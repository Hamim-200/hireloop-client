"use client"

// Search bar for the Browse Jobs page — mirrors the Figma
// "Section - Search & Quick Filters".
//
// Submitting preserves the active sidebar filters and replaces only the
// free-text fields, so search + filters compose.

import { useRouter } from "next/navigation"
import { MapPin, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const fieldClass =
  "surface-field h-11 w-full rounded-lg pl-9 text-sm text-[#EDEDEF] placeholder:text-white/40"

export function JobSearchBar({
  defaultQuery = "",
  defaultLocation = "",
  currentQuery = "",
}: {
  defaultQuery?: string
  defaultLocation?: string
  /** Current URL query string (without "?") — preserves sidebar filters. */
  currentQuery?: string
}) {
  const router = useRouter()

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const data = new FormData(event.currentTarget)
    const q = String(data.get("q") ?? "").trim()
    const location = String(data.get("location") ?? "").trim()

    const params = new URLSearchParams(currentQuery)
    if (q) params.set("q", q)
    else params.delete("q")
    if (location) params.set("location", location)
    else params.delete("location")

    const query = params.toString()
    router.push(query ? `/browse-jobs?${query}` : "/browse-jobs")
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5"
    >
      <div className="relative flex-1">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/40"
        />
        <Input
          key={defaultQuery}
          name="q"
          defaultValue={defaultQuery}
          aria-label="Search jobs"
          placeholder="Search by job title, company or keyword…"
          className={fieldClass}
        />
      </div>

      <div className="relative sm:w-64">
        <MapPin
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/40"
        />
        <Input
          key={defaultLocation}
          name="location"
          defaultValue={defaultLocation}
          aria-label="Location or remote"
          placeholder="Location or Remote"
          className={fieldClass}
        />
      </div>

      <Button
        type="submit"
        className={cn("btn-brand h-11 shrink-0 px-5 text-white")}
      >
        Search Jobs
      </Button>
    </form>
  )
}
