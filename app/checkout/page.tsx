// Checkout — public plan upgrade page. Card fields live on Stripe's hosted
// Checkout page, so this page only summarises the order and hands off.

import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  Sparkles,
} from "lucide-react"

import { auth } from "@/lib/auth"
import { FREE_APPLICATION_LIMIT, FREE_JOB_LIMIT, PRO_PLAN } from "@/lib/plans"
import { PayButton } from "./_components/pay-button"

const ERROR_MESSAGES: Record<string, string> = {
  "not-configured":
    "Payments are not configured yet. Add STRIPE_SECRET_KEY to the environment and try again.",
  checkout: "We could not start the checkout. Please try again.",
}

const SEEKER_PERKS = [
  `Unlimited job applications (free plan is capped at ${FREE_APPLICATION_LIMIT})`,
  "Priority placement in recruiter search",
  "Early access to new job posts",
] as const

const RECRUITER_PERKS = [
  `Unlimited job posts (free plan is capped at ${FREE_JOB_LIMIT})`,
  "Priority placement for your job listings",
  "Early access to new candidate tools",
] as const

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{
    canceled?: string
    error?: string
    reason?: string
    jobId?: string
  }>
}) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/sign-in?redirectTo=/checkout")

  const isRecruiter = session.user.role === "recruiter"

  // Already upgraded — don't charge twice.
  if (session.user.premium) {
    redirect(
      isRecruiter ? "/dashboard/recruiter/jobs" : "/dashboard/seeker/billing"
    )
  }

  const { canceled, error, reason, jobId: rawJobId } = await searchParams
  const errorMessage = error
    ? (ERROR_MESSAGES[error] ?? ERROR_MESSAGES.checkout)
    : null

  // The apply gate passes the job it interrupted so the user can go straight
  // back after upgrading. Anything else falls back to the right dashboard.
  const jobId = rawJobId && /^[a-f0-9]{24}$/i.test(rawJobId) ? rawJobId : null
  const backHref = isRecruiter
    ? "/dashboard/recruiter/jobs"
    : jobId
      ? `/browse-jobs/${jobId}`
      : "/browse-jobs"
  const blockedByJobLimit = isRecruiter && reason === "job-limit"
  const blockedByApplicationLimit = !isRecruiter && reason === "limit"
  const perks = isRecruiter ? RECRUITER_PERKS : SEEKER_PERKS
  const planDescription = isRecruiter
    ? "Unlimited job posts and priority listing visibility"
    : PRO_PLAN.description

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-white"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {isRecruiter
          ? "Back to Manage Jobs"
          : jobId
            ? "Back to the job"
            : "Back to jobs"}
      </Link>

      <header className="mt-5">
        <p className="text-xs font-medium tracking-wide text-[#8B85FF] uppercase">
          Checkout
        </p>
        <h1 className="mt-1 font-heading text-[28px] leading-[1.15] font-bold tracking-[-0.02em] text-white">
          Upgrade to {PRO_PLAN.name}
        </h1>
        <p className="mt-1.5 max-w-xl text-sm text-white/60">
          One payment, no subscription. Your account is upgraded as soon as
          Stripe confirms the payment.
        </p>
      </header>

      {blockedByJobLimit ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-lg border border-[#5C53FE]/35 bg-[#5C53FE]/10 px-4 py-3.5 text-sm text-[#D6D3FF]"
        >
          <Sparkles
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-[#A6A1FF]"
          />
          <p>
            <span className="font-medium text-white">
              You&apos;ve used all {FREE_JOB_LIMIT} free job posts.
            </span>{" "}
            Hireloop Pro removes the limit, so you can publish as many listings
            as you need.
          </p>
        </div>
      ) : null}

      {blockedByApplicationLimit ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-lg border border-[#5C53FE]/35 bg-[#5C53FE]/10 px-4 py-3.5 text-sm text-[#D6D3FF]"
        >
          <Sparkles
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-[#A6A1FF]"
          />
          <p>
            <span className="font-medium text-white">
              You&apos;ve used all {FREE_APPLICATION_LIMIT} free applications.
            </span>{" "}
            Hireloop Pro removes the limit, so you can apply to this job and as
            many others as you like.
          </p>
        </div>
      ) : null}

      {canceled ? (
        <p
          role="status"
          className="mt-6 rounded-lg border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200"
        >
          Payment canceled — nothing was charged. You can try again whenever
          you&apos;re ready.
        </p>
      ) : null}

      {errorMessage ? (
        <p
          role="alert"
          className="mt-6 rounded-lg border border-red-400/25 bg-red-400/10 px-4 py-3 text-sm text-red-200"
        >
          {errorMessage}
        </p>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Order summary */}
        <section className="surface-card p-6">
          <p className="text-xs font-medium tracking-wide text-white/40 uppercase">
            Order summary
          </p>

          <div className="mt-5 flex items-start justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <h2 className="font-heading text-lg font-semibold text-white">
                {PRO_PLAN.name}
              </h2>
              <p className="mt-1 text-sm text-white/50">{planDescription}</p>
            </div>
            <p className="text-lg font-semibold whitespace-nowrap text-white">
              {PRO_PLAN.priceLabel}
            </p>
          </div>

          <dl className="mt-4 flex flex-col gap-2.5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-white/50">Billing</dt>
              <dd className="text-white/80">One-time payment</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-white/50">Account</dt>
              <dd className="max-w-[60%] truncate text-white/80">
                {session.user.email}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-lg font-semibold text-white">
            <span>Total</span>
            <span className="whitespace-nowrap">{PRO_PLAN.priceLabel}</span>
          </div>
        </section>

        {/* Payment hand-off */}
        <section className="surface-card flex flex-col p-6">
          <h2 className="font-heading text-lg font-semibold text-white">
            Payment method
          </h2>

          <div className="mt-5 overflow-hidden rounded-lg border border-white/10">
            <div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.04] px-4 py-3.5">
              <CreditCard aria-hidden className="size-5 text-white/60" />
              <span className="text-sm font-medium text-white">Card</span>
            </div>
            <p className="p-4 text-sm leading-6 text-white/55">
              You&apos;ll be redirected to Stripe&apos;s secure checkout to
              complete your payment. Card details are never stored on HireLoop.
            </p>
          </div>

          <div className="mt-auto pt-6">
            <PayButton
              label={`Checkout ${PRO_PLAN.priceLabel}`}
              returnTo={
                isRecruiter
                  ? "/dashboard/recruiter/jobs"
                  : jobId
                    ? `/browse-jobs/${jobId}`
                    : "/browse-jobs"
              }
            />
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-white/40">
              <Lock aria-hidden className="size-3.5" />
              Powered by Stripe
            </p>
          </div>
        </section>
      </div>

      <section className="surface-card mt-6 p-6">
        <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-white">
          <Sparkles aria-hidden className="size-4 text-[#8B85FF]" />
          What you unlock
        </h2>
        <ul className="mt-4 flex list-none flex-col gap-2.5">
          {perks.map((perk) => (
            <li
              key={perk}
              className="flex items-start gap-2.5 text-sm text-white/60"
            >
              <CheckCircle2
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-[#8B85FF]"
              />
              {perk}
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
