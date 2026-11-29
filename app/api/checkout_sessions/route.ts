import { headers } from "next/headers"
import { NextResponse } from "next/server"
import type Stripe from "stripe"

import { auth } from "@/lib/auth"
import { PRO_PLAN } from "@/lib/plans"
import { getStripe } from "@/lib/stripe"

/**
 * Creates a Stripe Checkout Session for the Hireloop Pro plan and sends the
 * browser to Stripe's hosted page.
 *
 * Supports both callers:
 * - `fetch()` from the Pay button (asks for JSON, then follows `data.url`)
 * - a plain HTML form POST (falls back to a 303 redirect)
 */

/** Only same-origin relative paths may be used as a post-payment destination. */
const safeReturnTo = (value: unknown): string | null => {
  if (typeof value !== "string") return null
  const path = value.trim()
  if (!path.startsWith("/") || path.startsWith("//") || path.length > 300) {
    return null
  }
  return path
}

/** Read `returnTo` from either a JSON fetch body or a no-JS form post. */
const readReturnTo = async (request: Request) => {
  const contentType = request.headers.get("content-type") ?? ""
  try {
    if (contentType.includes("application/json")) {
      const body = await request.json()
      return safeReturnTo(body?.returnTo)
    }
    const form = await request.formData()
    return safeReturnTo(form.get("returnTo"))
  } catch {
    return null
  }
}

/** The plan exactly as advertised on the checkout page. */
const builtInLineItem = (): Stripe.Checkout.SessionCreateParams.LineItem => ({
  price_data: {
    currency: PRO_PLAN.currency,
    unit_amount: PRO_PLAN.unitAmount,
    product_data: {
      name: PRO_PLAN.name,
      description: PRO_PLAN.description,
    },
  },
  quantity: 1,
})

/**
 * Prefer a dashboard Price when one is configured, but only if it charges the
 * same amount the page advertises. A stale/mismatched STRIPE_PRICE_ID would
 * otherwise silently charge a different total than the "$20.00" on screen.
 */
const resolveLineItems = async (
  stripe: Stripe
): Promise<Stripe.Checkout.SessionCreateParams.LineItem[]> => {
  const priceId = process.env.STRIPE_PRICE_ID
  if (!priceId) return [builtInLineItem()]

  try {
    const price = await stripe.prices.retrieve(priceId)
    if (
      price.unit_amount === PRO_PLAN.unitAmount &&
      price.currency === PRO_PLAN.currency
    ) {
      return [{ price: priceId, quantity: 1 }]
    }
    console.warn(
      `[checkout] STRIPE_PRICE_ID ${priceId} is ${price.unit_amount ?? "unknown"} ${price.currency}, expected ${PRO_PLAN.unitAmount} ${PRO_PLAN.currency}. Using the built-in ${PRO_PLAN.priceLabel} plan.`
    )
  } catch {
    console.warn(
      `[checkout] Could not load STRIPE_PRICE_ID ${priceId}. Using the built-in ${PRO_PLAN.priceLabel} plan.`
    )
  }

  return [builtInLineItem()]
}

export async function POST(request: Request) {
  const headersList = await headers()
  const wantsJson = (headersList.get("accept") ?? "").includes(
    "application/json"
  )
  const originHeader = headersList.get("origin")
  const origin =
    originHeader && originHeader !== "null"
      ? originHeader
      : (process.env.BETTER_AUTH_URL ?? "http://localhost:3000")

  // JSON for the fetch caller, redirect for the no-JS form.
  const fail = (status: number, error: string, location: string) =>
    wantsJson
      ? NextResponse.json({ error }, { status })
      : NextResponse.redirect(new URL(location, origin), 303)

  const session = await auth.api.getSession({ headers: headersList })
  if (!session) {
    return fail(
      401,
      "Sign in to continue to checkout.",
      "/sign-in?redirectTo=/checkout"
    )
  }

  const stripe = getStripe()
  if (!stripe) {
    return fail(
      503,
      "Payments are not configured yet. Add STRIPE_SECRET_KEY to the environment.",
      "/checkout?error=not-configured"
    )
  }

  // Already upgraded — don't create a second payment.
  if (session.user.premium) {
    return fail(
      409,
      "You're already on Hireloop Pro.",
      session.user.role === "recruiter"
        ? "/dashboard/recruiter/jobs"
        : "/dashboard/seeker/billing"
    )
  }

  try {
    const returnTo = await readReturnTo(request)

    const lineItems = await resolveLineItems(stripe)

    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      customer_email: session.user.email,
      // Both reference the signed-in user so the success page can upgrade the
      // right account without trusting client input.
      client_reference_id: session.user.id,
      metadata: {
        userId: session.user.id,
        ...(returnTo ? { returnTo } : {}),
      },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout?canceled=1`,
    })

    if (!checkout.url) {
      throw new Error("Stripe did not return a checkout URL.")
    }

    return wantsJson
      ? NextResponse.json({ url: checkout.url })
      : NextResponse.redirect(checkout.url, 303)
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not start checkout."
    return fail(500, message, "/checkout?error=checkout")
  }
}
