// Sidebar filters for the Browse Jobs page — from the Figma
// "Aside - Sidebar Filters" (labels 13px, counts right-aligned, filter
// groups stacked in one card).
//
// Job Type and Job Category are single-select (radio inputs); Work
// Arrangement is a multi-select checkbox. Selections update the URL and the
// server component re-fetches the filtered list. Counts are computed from the
// unfiltered job list so they describe the whole catalogue.

import Link from "next/link"

import {
  FilterChecklist,
  type FilterOption,
} from "@/components/shared/filter-checklist"
import { JOB_CATEGORIES, JOB_TYPES, type JobRow } from "@/lib/types/jobs"

/** Job counts per facet, mirrored in the Figma sidebar ("Full-time  1.2k"). */
const countOptions = (
  facet: (job: JobRow) => string,
  allOptions: readonly string[],
  jobs: readonly JobRow[]
): FilterOption[] =>
  allOptions.map((option) => ({
    value: option,
    label: option,
    count: jobs.filter((job) => facet(job) === option).length,
  }))

export function JobFiltersPanel({
  jobs,
  selected,
  currentQuery = "",
}: {
  jobs: readonly JobRow[]
  selected: {
    jobType?: string
    category?: string
    isRemote?: string
  }
  /** Current URL query string (without "?") — preserves other filters. */
  currentQuery?: string
}) {
  return (
    <section className="surface-card p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-semibold tracking-[-0.01em] text-[#EDEDEF]">
          Filters
        </h2>
        <Link
          href="/browse-jobs"
          className="text-xs text-white/40 transition-colors hover:text-white"
        >
          Reset
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-6">
        <FilterChecklist
          legend="Job Type"
          name="jobType"
          multiple={false}
          value={selected.jobType ? [selected.jobType] : []}
          currentQuery={currentQuery}
          options={countOptions((job) => job.jobType, JOB_TYPES, jobs)}
        />
        <FilterChecklist
          legend="Job Category"
          name="category"
          multiple={false}
          value={selected.category ? [selected.category] : []}
          currentQuery={currentQuery}
          options={countOptions((job) => job.category, JOB_CATEGORIES, jobs)}
        />
        <FilterChecklist
          legend="Work Arrangement"
          name="isRemote"
          value={selected.isRemote === "remote" ? ["remote"] : []}
          currentQuery={currentQuery}
          options={[
            {
              value: "remote",
              label: "Remote only",
              count: jobs.filter((job) => job.isRemote).length,
            },
          ]}
        />
      </div>
    </section>
  )
}
