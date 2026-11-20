// Billing — current plan, application allowance, and the upgrade entry point.
// Premium lives on the user document; if a paid payment is already on record
// but the flag never landed, this page repairs it on load.

import Link from "next/link"
import { CheckCircle2, Sparkles, Wallet } from "lucide-react"

import { PageContainer } from "@/components/dashboard/page-shell"
import { getApplicationsCount } from "@/lib/api/applications"
import { getUserPremiumById } from "@/lib/api/user"
import { requireRole } from "@/lib/dashboard"
import { FREE_APPLICATION_LIMIT, PRO_PLAN } from "@/lib/plans"
import { repairPremiumFromPayments } from "@/lib/premium"

const PERKS = [
  `Unlimited job applications (free plan is capped at ${FREE_APPLICATION_LIMIT})`,
  "Priority placement in recruiter search",
  "Early access to new job posts",
] as const

export default async function SeekerBillingPage() {
  const session = await requireRole("seeker")

  // Self-heal: a completed payment whose upgrade was interrupted should not
  // leave the user stuck on the free limit.
  await repairPremiumFromPayments(session.user.id)

  const [isPremium, appliedCount] = await Promise.all([
    getUserPremiumById(session.user.id),
    getApplicationsCount(`applicantId=${encodeURIComponent(session.user.id)}`),
  ])

  const usedPercent = isPremium
    ? 100
    : Math.min(100, Math.round((appliedCount / FREE_APPLICATION_LIMIT) * 100))

  return (
    <PageContainer width="narrow">
      <header className="mb-8">
        <p className="text-xs font-medium tracking-wide text-[#8B85FF] uppercase">
          Billing
        </p>
        <h1 className="mt-1 font-heading text-[28px] leading-[1.15] font-bold tracking-[-0.02em] text-white">
          Plan &amp; usage
        </h1>
        <p className="mt-1.5 text-sm text-white/60">
          See your current plan and upgrade when you need more applications.
        </p>
      </header>

      <section className="surface-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span
              aria-hidden
              className="brand-chip flex size-11 shrink-0 items-center justify-center rounded-xl"
            >
              <Wallet className="size-5" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-semibold text-white">
                {isPremium ? PRO_PLAN.name : "Free plan"}
              </h2>
              <p className="mt-1 text-sm text-white/55">
                {isPremium
                  ? "Unlimited applications and premium visibility."
                  : `Apply to up to ${FREE_APPLICATION_LIMIT} jobs.`}
              </p>
            </div>
          </div>

          <span
            className={
              isPremium
                ? "inline-flex h-6 items-center rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 text-xs font-medium text-emerald-300"
                : "inline-flex h-6 items-center rounded-full border border-white/15 bg-white/[0.04] px-2.5 text-xs font-medium text-white/60"
            }
          >
            {isPremium ? "Active" : "Free"}
          </span>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-white/55">Applications</span>
            <span className="font-medium text-[#EDEDEF]">
              {isPremium
                ? `${appliedCount} submitted`
                : `${appliedCount} of ${FREE_APPLICATION_LIMIT} used`}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Free application allowance"
            aria-valuemin={0}
            aria-valuemax={FREE_APPLICATION_LIMIT}
            aria-valuenow={isPremium ? FREE_APPLICATION_LIMIT : appliedCount}
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"
          >
            <div
              className="h-full rounded-full bg-[#5C53FE] transition-[width]"
              style={{ width: `${usedPercent}%` }}
            />
          </div>

          {isPremium ? (
            <p className="mt-3 text-xs text-white/40">
              Your allowance is unlimited. Thanks for supporting HireLoop.
            </p>
          ) : (
            <p className="mt-3 text-xs text-white/40">
              {appliedCount >= FREE_APPLICATION_LIMIT
                ? "You've reached the free limit — upgrade to keep applying."
                : `${FREE_APPLICATION_LIMIT - appliedCount} free application${
                    FREE_APPLICATION_LIMIT - appliedCount === 1 ? "" : "s"
                  } left.`}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {isPremium ? (
            <Link
              href="/browse-jobs"
              className="flex h-11 items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-[#0B0B0C] transition-colors hover:bg-white/90"
            >
              Browse jobs
            </Link>
          ) : (
            <>
              <Link
                href="/checkout"
                className="btn-brand flex h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold text-white transition-colors"
              >
                <Sparkles aria-hidden className="size-4" />
                Upgrade for {PRO_PLAN.priceLabel}
              </Link>
              <span className="text-xs text-white/40">
                One-time payment · powered by Stripe
              </span>
            </>
          )}
        </div>
      </section>

      <section className="surface-card mt-6 p-6">
        <h2 className="font-heading text-base font-semibold text-white">
          {isPremium ? "Your Pro benefits" : "What Pro includes"}
        </h2>
        <ul className="mt-4 flex list-none flex-col gap-2.5">
          {PERKS.map((perk) => (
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
    </PageContainer>
  )
}
