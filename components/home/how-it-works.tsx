import Link from "next/link"
import { ArrowRight, FileUser, Search, Send } from "lucide-react"

/**
 * Homepage "how it works" band — a quieter, editorial counterpoint to the
 * hero: eyebrow label, left-aligned heading and a three-step process row.
 */

const STEPS = [
  {
    icon: FileUser,
    title: "Build your profile",
    body: "Add your role, skills and salary expectations once. Recruiters see the short version — you control the details.",
  },
  {
    icon: Search,
    title: "Find the right fit",
    body: "Filter by title, location, salary and remote work. Every listing is reviewed before it goes live.",
  },
  {
    icon: Send,
    title: "Apply in one click",
    body: "Send your saved profile to any role and track every application from a single dashboard.",
  },
] as const

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="relative overflow-hidden border-t border-white/5 bg-[#0A0A0B] text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#5C53FE]/40 to-transparent"
      />

      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <span className="font-badge text-xs tracking-[0.18em] text-[#8B85FF] uppercase">
              How HireLoop works
            </span>
            <h2
              id="how-it-works-heading"
              className="mt-3 font-heading text-3xl leading-tight font-semibold tracking-[-0.02em] text-white sm:text-4xl"
            >
              Three steps from browsing to hired
            </h2>
          </div>

          <Link
            href="/browse-jobs"
            className="group inline-flex w-fit items-center gap-2 text-sm font-medium text-white/70 transition-colors hover:text-white"
          >
            Browse open roles
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }, index) => (
            <li
              key={title}
              className="surface-card group relative overflow-hidden p-6 transition-colors hover:border-white/20"
            >
              <span
                aria-hidden="true"
                className="absolute top-5 right-5 font-heading text-5xl font-semibold tracking-[-0.04em] text-white/[0.06] transition-colors group-hover:text-white/10"
              >
                0{index + 1}
              </span>

              <span className="brand-chip flex size-11 items-center justify-center rounded-lg">
                <Icon aria-hidden="true" className="size-5" />
              </span>

              <h3 className="mt-6 font-heading text-lg font-semibold tracking-[-0.01em] text-white">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-white/55">{body}</p>
            </li>
          ))}
        </ol>

        <p className="mt-10 text-center text-sm text-white/40">
          Looking for talent instead?{" "}
          <Link
            href="/sign-up"
            className="text-[#A6A1FF] underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            Post a job as a recruiter
          </Link>
          .
        </p>
      </div>
    </section>
  )
}
