import Link from "next/link"
import { Check, Sparkles } from "lucide-react"

import { FREE_APPLICATION_LIMIT, PRO_PLAN } from "@/lib/plans"

const FREE_FEATURES = [
  `Apply to up to ${FREE_APPLICATION_LIMIT} jobs`,
  "Saved jobs and application tracking",
  "Browse every open role",
] as const

const PRO_FEATURES = [
  "Unlimited job applications",
  "Priority placement in recruiter search",
  "Early access to new job posts",
] as const

export default function PricingPage() {
  return (
    <main className="bg-[#0A0A0B] text-white">
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <header className="mx-auto max-w-2xl text-center">
          <span className="font-badge text-xs tracking-[0.18em] text-[#8B85FF] uppercase">
            Pricing
          </span>
          <h1 className="mt-4 font-heading text-4xl leading-[1.1] font-bold tracking-[-0.02em] sm:text-5xl">
            Simple plans, no surprises
          </h1>
          <p className="mt-4 text-base leading-7 text-white/60">
            Start free. Upgrade only when you need more applications — cancel
            anytime.
          </p>
        </header>

        <div className="mx-auto mt-12 grid max-w-4xl gap-4 md:grid-cols-2">
          <article className="surface-card flex flex-col p-6 sm:p-8">
            <h2 className="font-heading text-xl font-semibold text-white">
              Free
            </h2>
            <p className="mt-1 text-sm text-white/50">
              Everything you need to start looking.
            </p>
            <p className="mt-8 font-heading text-4xl font-semibold tracking-[-0.02em]">
              $0
              <span className="ml-1 text-sm font-normal text-white/40">
                forever
              </span>
            </p>
            <ul className="mt-8 flex flex-1 flex-col gap-3 text-sm text-white/70">
              {FREE_FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-white/40"
                  />
                  {feature}
                </li>
              ))}
            </ul>
            <Link
              href="/sign-up"
              className="mt-8 inline-flex h-11 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-sm font-semibold text-white transition-colors hover:border-white/25"
            >
              Get started
            </Link>
          </article>

          <article className="relative flex flex-col overflow-hidden rounded-xl border border-[#5C53FE]/40 bg-[#5C53FE]/10 p-6 sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 size-48 rounded-full bg-[#5C53FE]/20 blur-3xl"
            />
            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-xl font-semibold text-white">
                  {PRO_PLAN.name}
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5C53FE]/40 bg-[#5C53FE]/20 px-2.5 py-1 text-xs font-medium text-[#D6D3FF]">
                  <Sparkles aria-hidden="true" className="size-3.5" />
                  Pro
                </span>
              </div>
              <p className="mt-1 text-sm text-white/60">
                {PRO_PLAN.description}.
              </p>
              <p className="mt-8 font-heading text-4xl font-semibold tracking-[-0.02em]">
                {PRO_PLAN.priceLabel}
                <span className="ml-1 text-sm font-normal text-white/50">
                  one-time
                </span>
              </p>
              <ul className="mt-8 flex flex-col gap-3 text-sm text-white/80">
                {PRO_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-[#A6A1FF]"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href="/checkout"
                className="btn-brand mt-8 inline-flex h-11 items-center justify-center rounded-lg text-sm font-semibold text-white transition-colors"
              >
                Upgrade to Pro
              </Link>
            </div>
          </article>
        </div>
      </section>
    </main>
  )
}
