// Payment success — receipt + verification. Stripe redirects here with
// ?session_id=…; we re-read the session server-side, make sure it is paid, and
// activate Pro for the signed-in owner (idempotent, safe to refresh).

import Link from "next/link"
import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { ArrowRight, Check, ShieldCheck, TriangleAlert } from "lucide-react"

import { auth } from "@/lib/auth"
import { PRO_PLAN } from "@/lib/plans"
import { verifyAndGrantPremium } from "@/lib/premium"
import { getStripe } from "@/lib/stripe"
import { RetryVerification } from "./_components/retry-verification"

// Fixed en-US so SSR and client agree.
const formatDate = (unixSeconds: number) =>
  new Date(unixSeconds * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })

/** Mono chip for long Stripe ids — truncated visually, selectable fully. */
function IdChip({ id }: { id: string }) {
  return (
    <code
      title={id}
      className="max-w-[190px] truncate rounded bg-white/[0.06] px-2 py-1 font-mono text-[11px] text-white/60 select-all"
    >
      {id}
    </code>
  )
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const { session_id } = await searchParams
  if (!session_id) notFound()

  const stripe = getStripe()
  if (!stripe) {
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-16">
        <div className="surface-card p-8 text-center">
          <span
            aria-hidden
            className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-400/15"
          >
            <TriangleAlert className="size-6 text-amber-300" />
          </span>
          <h1 className="mt-5 font-heading text-xl font-semibold text-white">
            Payments are not configured
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-white/55">
            Add <code className="text-white/80">STRIPE_SECRET_KEY</code> to the
            environment, then reopen the checkout to complete a payment.
          </p>
          <Link
            href="/checkout"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-[#0B0B0C] transition-colors hover:bg-white/90"
          >
            Back to checkout
          </Link>
        </div>
      </main>
    )
  }

  // Only signed-in users may view (and verify) a receipt.
  const appSession = await auth.api.getSession({ headers: await headers() })
  if (!appSession) {
    redirect(
      `/sign-in?redirectTo=${encodeURIComponent(
        `/checkout/success?session_id=${session_id}`
      )}`
    )
  }

  let checkoutSession
  try {
    checkoutSession = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["line_items", "payment_intent"],
    })
  } catch {
    notFound()
  }

  if (checkoutSession.status === "open") redirect("/checkout")
  if (
    checkoutSession.status !== "complete" ||
    checkoutSession.payment_status !== "paid"
  ) {
    redirect("/checkout?canceled=1")
  }

  // The payment belongs to the account that started checkout.
  const paidUserId = checkoutSession.metadata?.userId
  if (paidUserId && paidUserId !== appSession.user.id) notFound()

  // Verify + activate Pro in this app (same Stripe key and same Mongo database
  // that the Express API reads). Idempotent, so a refresh is harmless.
  const verification = await verifyAndGrantPremium(
    session_id,
    appSession.user.id
  )

  const paymentIntent =
    typeof checkoutSession.payment_intent === "object"
      ? checkoutSession.payment_intent
      : null
  const transactionId = paymentIntent?.id ?? checkoutSession.id
  // Stripe amounts are in the smallest currency unit (cents).
  const amount = (
    (checkoutSession.amount_total ?? PRO_PLAN.unitAmount) / 100
  ).toLocaleString("en-US", {
    style: "currency",
    currency: checkoutSession.currency || PRO_PLAN.currency,
  })
  const lineItems = checkoutSession.line_items?.data ?? []
  const planName = lineItems[0]?.description || PRO_PLAN.name

  // Checkout remembers which page sent the user here (usually the job they
  // were blocked on) so they can carry on applying right away.
  const requestedReturn = checkoutSession.metadata?.returnTo
  const returnTo =
    requestedReturn &&
    requestedReturn.startsWith("/") &&
    !requestedReturn.startsWith("//")
      ? requestedReturn
      : null

  // Recruiters unlock job posts, seekers unlock applications.
  const isRecruiter = appSession.user.role === "recruiter"
  const dashboardHref = isRecruiter
    ? "/dashboard/recruiter/jobs"
    : "/dashboard/seeker/applications"
  const dashboardLabel = isRecruiter
    ? "Go to Manage Jobs"
    : "Go to My Applications"

  return (
    <main className="relative mx-auto w-full max-w-xl px-4 py-12 sm:py-16">
      {/* Decorative brand glow behind the card */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#5C53FE]/15 blur-[120px]"
      />

      <section className="surface-card relative px-6 py-10 text-center sm:px-10">
        <div className="flex justify-center">
          <span
            aria-hidden
            className="flex size-16 items-center justify-center rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.08)]"
          >
            <Check strokeWidth={3} className="size-8 text-white" />
          </span>
        </div>

        <p className="mt-7 inline-flex h-5 items-center rounded border border-[#8B85FF]/40 bg-[#5C53FE]/15 px-3 text-[11px] font-medium tracking-[0.28em] text-[#A6A1FF] uppercase">
          Upgrade successful
        </p>

        <h1 className="mt-4 font-heading text-[22px] font-semibold tracking-[-0.02em] text-[#EDEDEF]">
          Welcome to {PRO_PLAN.name}
        </h1>

        <p className="mx-auto mt-4 max-w-[366px] text-sm leading-6 text-white/60">
          Your payment of {amount} was received. All premium features are
          unlocked on your account.
        </p>

        {!verification.success ? (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-left text-sm text-amber-200"
          >
            <p>
              Payment confirmed, but we could not activate Pro automatically
              {verification.message ? `: ${verification.message}` : "."} Retry
              the activation below or refresh this page.
            </p>
            <RetryVerification sessionId={session_id} />
          </div>
        ) : null}

        {/* Verified session box with receipt details */}
        <div className="mt-8 rounded-xl border border-white/10 bg-black/40 px-4 py-3.5 text-left">
          <div className="flex items-center gap-2.5">
            <ShieldCheck
              aria-hidden
              className="size-5 shrink-0 text-white/40"
            />
            <span className="text-[13px] font-medium text-white/60">
              Session verified
            </span>
            <span className="ml-auto">
              <IdChip id={session_id} />
            </span>
          </div>

          <dl className="mt-3 divide-y divide-white/10 border-t border-white/10 pt-1">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="shrink-0 text-[13px] text-white/50">
                Transaction ID
              </dt>
              <dd>
                <IdChip id={transactionId} />
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-[13px] text-white/50">Plan</dt>
              <dd className="truncate text-[13px] text-[#EDEDEF]">
                {planName}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-[13px] text-white/50">Amount paid</dt>
              <dd className="text-[13px] font-medium text-[#EDEDEF]">
                {amount}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-[13px] text-white/50">Payment date</dt>
              <dd className="text-[13px] whitespace-nowrap text-[#EDEDEF]">
                {formatDate(checkoutSession.created)}
              </dd>
            </div>

            {checkoutSession.customer_email ? (
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[13px] text-white/50">Receipt email</dt>
                <dd className="truncate text-[13px] text-[#EDEDEF]">
                  {checkoutSession.customer_email}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>

        <Link
          href={returnTo ?? dashboardHref}
          className="mt-8 flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-black transition-colors hover:bg-white/90"
        >
          {returnTo
            ? isRecruiter
              ? "Continue to Manage Jobs"
              : "Continue applying"
            : dashboardLabel}
          <ArrowRight aria-hidden className="size-4" />
        </Link>

        {returnTo ? (
          <Link
            href={dashboardHref}
            className="mt-4 inline-flex text-sm text-white/50 transition-colors hover:text-white"
          >
            {dashboardLabel}
          </Link>
        ) : null}
      </section>
    </main>
  )
}
