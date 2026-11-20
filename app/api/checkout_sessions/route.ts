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
 * - `fetch()` from the Pay button (asks for JSON, then assigns `data.url`)
 * - a plain HTML form POST (falls back to a 303 redirect)
 */
export async function POST() {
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
  if (session.user.role === "seeker" && session.user.premium) {
    return fail(
      409,
      "You're already on Hireloop Pro.",
      "/dashboard/seeker/billing"
    )
  }

  try {
    // Prefer a dashboard Price when one is configured; otherwise sell the
    // inline plan so checkout works with just a secret key.
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = process
      .env.STRIPE_PRICE_ID
      ? [{ price: process.env.STRIPE_PRICE_ID, quantity: 1 }]
      : [
          {
            price_data: {
              currency: PRO_PLAN.currency,
              unit_amount: PRO_PLAN.unitAmount,
              product_data: {
                name: PRO_PLAN.name,
                description: PRO_PLAN.description,
              },
            },
            quantity: 1,
          },
        ]

    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      customer_email: session.user.email,
      // Both reference the signed-in user so the success page can upgrade the
      // right account without trusting client input.
      client_reference_id: session.user.id,
      metadata: { userId: session.user.id },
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
