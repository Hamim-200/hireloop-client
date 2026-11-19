import Link from "next/link"
import { ChartNoAxesColumn, SearchCheck, Star, UserSearch } from "lucide-react"
import { Search, MapPin } from "lucide-react"

/**
 * Homepage hero — refined minimal: near-black canvas with a single faint
 * glow, quiet badge, clean search field and a calm stats band.
 */

const STATS = [
  { icon: SearchCheck, value: "50K", label: "Active Jobs" },
  { icon: ChartNoAxesColumn, value: "12K", label: "Companies" },
  { icon: UserSearch, value: "2M", label: "Job Seekers" },
  { icon: Star, value: "97%", label: "Satisfaction Rate" },
] as const

const TRENDING = [
  "Product Designer",
  "AI Engineering",
  "Dev-ops Engineer",
] as const

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#0A0A0B] text-white">
      {/* Decorative background: one very faint brand glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-240px] left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-[#5C53FE]/10 blur-[140px]" />
      </div>

      <div className="relative z-10 mx-auto flex max-w-[784px] flex-col items-center px-4 pt-24 text-center sm:px-6">
        {/* Announcement badge */}
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-[#8B85FF]"
          />
          <span className="font-badge text-xs leading-5 whitespace-nowrap text-white/70">
            50,000+ new jobs this month
          </span>
        </div>

        <h1 className="mt-8 font-heading text-[40px] leading-[1.15] font-bold tracking-[-0.02em] text-white sm:text-[48px] lg:text-[56px] lg:leading-[64px]">
          Find Your Dream Job Today
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-white/60 sm:text-lg">
          HireLoop connects top talent with world-class companies. Browse
          thousands of curated opportunities and land your next role.
        </p>

        {/* Search bar: title + location inputs and a search button */}
        <form
          action="/browse-jobs"
          method="get"
          className="mt-10 flex w-full flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-2 md:h-14 md:flex-row md:items-center md:py-0 md:pr-2 md:pl-4"
        >
          <label className="flex h-11 min-w-[200px] flex-1 items-center gap-2.5">
            <Search
              className="size-4 shrink-0 text-white/40"
              aria-hidden="true"
            />
            <input
              type="search"
              name="q"
              aria-label="Job title, skill or company"
              placeholder="Job title, skill or company"
              className="h-full w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
            />
          </label>

          <span
            aria-hidden="true"
            className="hidden h-5 w-px shrink-0 bg-white/10 md:block"
          />

          <label className="flex h-11 min-w-[200px] flex-1 items-center gap-2.5">
            <MapPin
              className="size-4 shrink-0 text-white/40"
              aria-hidden="true"
            />
            <input
              type="search"
              name="location"
              aria-label="Location or remote"
              placeholder="Location or Remote"
              className="h-full w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
            />
          </label>

          <button
            type="submit"
            aria-label="Search"
            className="flex h-11 w-full shrink-0 items-center justify-center rounded-lg bg-[#5C53FE] transition-colors hover:bg-[#6D64FF] md:w-11"
          >
            <Search className="size-4 text-white" aria-hidden="true" />
          </button>
        </form>

        {/* Trending positions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <span className="mr-2 text-sm text-white/40">Trending:</span>
          {TRENDING.map((title) => (
            <Link
              key={title}
              href={`/browse-jobs?q=${encodeURIComponent(title)}`}
              className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-white/60 transition-colors hover:border-white/20 hover:text-white"
            >
              {title}
            </Link>
          ))}
        </div>
      </div>

      {/* Stats band */}
      <div className="relative z-10 mx-auto mt-24 w-full max-w-6xl px-4 pb-20 sm:px-6">
        <p className="mx-auto max-w-xl text-center font-heading text-2xl leading-snug font-medium tracking-[-0.01em] text-white/70 sm:text-3xl">
          Assisting over 15,000 job seekers find their dream positions.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map(({ icon: Icon, value, label }) => (
            <div
              key={label}
              className="flex flex-col gap-6 rounded-xl border border-white/10 bg-white/[0.03] p-6 text-left"
            >
              <Icon className="size-5 text-[#8B85FF]" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <span className="font-heading text-4xl font-semibold tracking-[-0.02em] text-white">
                  {value}
                </span>
                <span className="text-sm text-white/50">{label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
