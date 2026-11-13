import Image from "next/image"
import Link from "next/link"
import {
  Briefcase,
  ChartNoAxesColumn,
  MapPin,
  Search,
  SearchCheck,
  Star,
  UserSearch,
} from "lucide-react"

/**
 * Homepage hero, built from the Hireloop Figma design ("Homepage" frame).
 *
 * Design tokens taken from the file:
 * - Page background: #010102 with purple (#5C53FE / #614FFB) ambient glows
 * - Headline: Manrope Bold 56px / 64px, tracking -2%, white
 * - Badge: gradient pill, Space Mono 20px, gradient side lines
 * - Search bar: #101010, white/20 border, 16px radius, #5C53FE search button
 * - Stats: gradient cards #010102 -> #1A1A1A, Plus Jakarta Sans 56px numbers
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
    <section className="relative overflow-hidden bg-[#010102] text-white">
      {/* Decorative background: glows, dotted texture and horizon disc */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-70px] left-1/2 h-[851px] w-[1840px] -translate-x-1/2 rounded-[50%] bg-[#614ffb]/10 blur-[116px]" />
        <div className="absolute top-[101px] left-1/2 h-[680px] w-[1840px] -translate-x-1/2 bg-[#5c53fe]/10 blur-[244px]" />
        <Image
          src="/hero-dots.png"
          alt=""
          width={1180}
          height={731}
          className="absolute top-[538px] left-1/2 hidden w-[1180px] max-w-none -translate-x-1/2 lg:block"
        />
        {/* Horizon: purple glow behind a dark disc, anchored to the section bottom */}
        <div className="absolute bottom-[-353px] left-1/2 h-[1037px] w-[1236px] -translate-x-1/2 rounded-[50%] bg-[#5c53fe]/40 blur-[148px]" />
        <div className="absolute bottom-[-377px] left-1/2 h-[1037px] w-[1208px] -translate-x-1/2 rounded-[50%] bg-[#010103]" />
      </div>

      <div className="relative z-10 mx-auto flex max-w-[784px] flex-col items-center px-4 pt-[120px] text-center sm:px-6">
        {/* Announcement badge with gradient border and fading side lines */}
        <div className="relative">
          <div className="rounded-full bg-[linear-gradient(180deg,rgba(168,168,168,0.3),rgba(168,168,168,0)_85%)] p-px">
            <div className="flex items-center gap-4 rounded-full bg-[linear-gradient(135deg,#414141,#111113_40%,#010102)] px-6 py-3 shadow-[inset_0_0_6px_6px_rgba(0,0,0,0.1)]">
              <Briefcase className="size-6 text-white" aria-hidden="true" />
              <span className="font-[family-name:var(--font-space-mono)] text-xl leading-6 whitespace-nowrap text-white">
                50,000+ new jobs this month
              </span>
            </div>
          </div>
          <span className="absolute top-1/2 right-full h-px w-16 bg-gradient-to-r from-transparent to-[#a8a8a8]/70" />
          <span className="absolute top-1/2 left-full h-px w-16 bg-gradient-to-r from-[#a8a8a8]/70 to-transparent" />
        </div>

        <h1 className="mt-8 font-[family-name:var(--font-manrope)] text-[40px] leading-[1.15] font-bold tracking-[-0.02em] text-white sm:text-[48px] lg:text-[56px] lg:leading-[64px]">
          Find Your Dream Job Today
        </h1>
        <p className="mt-4 font-[family-name:var(--font-manrope)] text-base leading-8 text-white/70 sm:text-xl">
          HireLoop connects top talent with world-class companies. Browse
          thousands of curated opportunities and land your next role — faster.
        </p>

        {/* Search bar: title + location inputs and a search button */}
        <form
          action="/jobs"
          method="get"
          className="mt-12 flex w-full flex-col gap-2 rounded-[16px] border border-white/20 bg-[#101010] p-2 md:h-16 md:flex-row md:items-center md:gap-x-6 md:py-0 md:pr-2 md:pl-6"
        >
          <label className="flex h-12 min-w-[200px] flex-1 items-center gap-2 md:h-9">
            <Search
              className="size-6 shrink-0 text-white/80"
              aria-hidden="true"
            />
            <input
              type="search"
              name="q"
              aria-label="Job title, skill or company"
              placeholder="Job title, skill or company"
              className="h-full w-full bg-transparent text-base leading-[27px] text-white outline-none placeholder:text-white/80"
            />
          </label>

          <span
            aria-hidden="true"
            className="hidden h-px w-[23px] shrink-0 bg-white/20 lg:block"
          />

          <label className="flex h-12 min-w-[200px] flex-1 items-center gap-2 md:h-9">
            <MapPin
              className="size-6 shrink-0 text-white/80"
              aria-hidden="true"
            />
            <input
              type="search"
              name="location"
              aria-label="Location or remote"
              placeholder="Location or Remote"
              className="h-full w-full bg-transparent text-base leading-[27px] text-white outline-none placeholder:text-white/80"
            />
          </label>

          <button
            type="submit"
            aria-label="Search"
            className="flex h-12 w-full shrink-0 items-center justify-center rounded-[12px] bg-[#5c53fe] shadow-[0_2px_4px_rgba(0,0,0,0.03)] transition-colors hover:bg-[#645bff] md:w-12"
          >
            <Search className="size-6 text-white" aria-hidden="true" />
          </button>
        </form>

        {/* Trending positions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <span className="font-[family-name:var(--font-manrope)] text-base leading-[21px] text-white/70">
            Trending Position
          </span>
          {TRENDING.map((title) => (
            <Link
              key={title}
              href={`/jobs?q=${encodeURIComponent(title)}`}
              className="rounded-full border border-white/10 bg-[#1a1a1b] px-3 py-1.5 font-[family-name:var(--font-manrope)] text-sm leading-[21px] text-white transition-colors hover:bg-white/10"
            >
              {title}
            </Link>
          ))}
        </div>
      </div>

      {/* Stats band */}
      <div className="relative z-10 mx-auto mt-32 w-full max-w-[1320px] px-4 sm:px-6 lg:mt-[428px]">
        <p className="mx-auto max-w-[600px] text-center font-[family-name:var(--font-instrument-sans)] text-3xl leading-[1.3] font-medium tracking-[-0.01em] text-white/70 sm:text-[40px] sm:leading-[52px]">
          Assisting over 15,000 job seekers find their dream positions.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map(({ icon: Icon, value, label }) => (
            <div
              key={label}
              className="flex h-[254px] flex-col justify-between rounded-[16px] border border-white/10 bg-linear-to-b from-[#010102] to-[#1a1a1a] p-6 text-left"
            >
              <Icon className="size-6 text-white" aria-hidden="true" />
              <div className="flex flex-col gap-4">
                <span className="font-[family-name:var(--font-plus-jakarta-sans)] text-[56px] leading-16 font-semibold tracking-[-0.02em] text-white">
                  {value}
                </span>
                <span className="font-[family-name:var(--font-inter-tight)] text-lg leading-[30px] text-white">
                  {label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
