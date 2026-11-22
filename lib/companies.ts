// Company summaries derived from job posts - shared by the admin Companies
// page and the recruiter "My Company" page (there is no company collection
// yet, so the job posts are the source of truth).

import type { JobRow } from "@/lib/types/jobs"

export type CompanySummary = {
  name: string
  jobs: number
  activeJobs: number
  applicants: number
  locations: string[]
  latestPostedAt?: string
}

export const summarizeCompanies = (
  jobs: readonly JobRow[]
): CompanySummary[] => {
  const byName = new Map<string, CompanySummary>()

  for (const job of jobs) {
    const name = job.companyName?.trim() || "Unnamed company"
    const summary: CompanySummary = byName.get(name) ?? {
      name,
      jobs: 0,
      activeJobs: 0,
      applicants: 0,
      locations: [],
    }

    summary.jobs += 1
    if ((job.status ?? "active") === "active") summary.activeJobs += 1
    summary.applicants += job.applicants ?? 0
    if (job.location && !summary.locations.includes(job.location)) {
      summary.locations.push(job.location)
    }
    if (
      job.postedAt &&
      (!summary.latestPostedAt || job.postedAt > summary.latestPostedAt)
    ) {
      summary.latestPostedAt = job.postedAt
    }

    byName.set(name, summary)
  }

  return [...byName.values()].sort(
    (a, b) => b.jobs - a.jobs || a.name.localeCompare(b.name)
  )
}
