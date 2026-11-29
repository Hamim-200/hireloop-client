// Dashboard page shell — container, page header, stat tiles and quick actions.
// Shared by every dashboard role so all pages look the same. Server-component
// friendly (no hooks/state).

import Link from "next/link"
import { ArrowUpRight, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** Content width: "narrow" (forms) | "wide" (tables/lists). */
export function PageContainer({
  width = "narrow",
  children,
}: {
  width?: "narrow" | "wide"
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full py-2 md:py-3",
        width === "wide" ? "max-w-6xl" : "max-w-3xl"
      )}
    >
      {children}
    </div>
  )
}

/** Overline + title + subtitle, with an optional right-aligned action slot. */
export function PageHeader({
  overline,
  title,
  subtitle,
  action,
}: {
  overline?: string
  title: string
  subtitle: string
  /** Right side element (e.g. a "New Job Post" Link). */
  action?: React.ReactNode
}) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        {overline ? (
          <span className="inline-flex w-fit items-center rounded-full border border-[#5C53FE]/25 bg-[#5C53FE]/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.14em] text-[#A6A1FF] uppercase">
            {overline}
          </span>
        ) : null}
        <h1 className="font-heading text-[28px] leading-[1.15] font-bold tracking-[-0.02em] text-white">
          {title}
        </h1>
        <p className="max-w-2xl text-sm text-white/55">{subtitle}</p>
      </div>
      {action}
    </header>
  )
}

/** Compact metric tile used on the dashboard home pages. */
export function StatCard({
  label,
  value,
  hint,
  tone = "text-[#A0A0AB]",
}: {
  label: string
  value: string | number
  hint?: string
  /** Tailwind text colour for the hint line. */
  tone?: string
}) {
  return (
    <div className="surface-card relative overflow-hidden px-5 py-4">
      <span
        aria-hidden
        className="pointer-events-none absolute -top-10 -right-10 size-24 rounded-full bg-[#5C53FE]/10 blur-2xl"
      />
      <p className="relative text-[13px] text-[#A0A0AB]">{label}</p>
      <p className="relative mt-2 text-[26px] leading-8 font-semibold text-[#EDEDEF]">
        {value}
      </p>
      {hint ? (
        <p className={cn("relative mt-1.5 text-[13px]", tone)}>{hint}</p>
      ) : null}
    </div>
  )
}

/** Large clickable tile linking to a dashboard section. */
export function QuickActionCard({
  href,
  title,
  description,
  icon: Icon,
}: {
  href: string
  title: string
  description: string
  icon: LucideIcon
}) {
  return (
    <Link
      href={href}
      className="surface-card group relative flex items-start gap-3 overflow-hidden p-5 transition-colors hover:border-[#5C53FE]/40 hover:bg-white/[0.05]"
    >
      <span className="brand-chip flex size-10 shrink-0 items-center justify-center rounded-lg">
        <Icon aria-hidden className="size-5" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-semibold text-[#EDEDEF]">{title}</span>
        <span className="mt-1 text-[13px] leading-5 text-white/50">
          {description}
        </span>
      </span>
      <ArrowUpRight
        aria-hidden
        className="ml-auto size-4 shrink-0 text-white/25 transition-colors group-hover:text-[#8B85FF]"
      />
    </Link>
  )
}

/** Numbered purple bullet + heading + carded body ("1 Basic Information"). */
export function SectionCard({
  index,
  title,
  children,
  className,
}: {
  index: number
  title: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("surface-card p-6", className)}>
      <h2 className="mb-6 flex items-center gap-3 font-heading text-lg font-semibold tracking-[-0.02em] text-white">
        <span className="brand-chip flex size-7 items-center justify-center rounded-lg text-sm font-semibold">
          {index}
        </span>
        {title}
      </h2>
      {children}
    </section>
  )
}
