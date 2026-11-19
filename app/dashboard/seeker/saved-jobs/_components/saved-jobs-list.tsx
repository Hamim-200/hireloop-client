"use client"

import { useMemo } from "react"
import Link from "next/link"

import JobCard from "@/app/components/JobCard"
import { useSavedJobIds } from "@/lib/saved-jobs"
import type { JobRow } from "@/lib/types/jobs"

export function SavedJobsList({ jobs }: { jobs: readonly JobRow[] }) {
  const savedIds = useSavedJobIds()
  const savedJobs = useMemo(
    () => jobs.filter((job) => savedIds.includes(job._id)),
    [jobs, savedIds]
  )

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-heading text-[22px] font-semibold tracking-[-0.02em] text-[#EDEDEF]">
          Saved Jobs
        </h1>
        <p className="mt-1 text-[13px] text-white/50">
          Bookmarks you saved while browsing the job board. Only this browser
          keeps them.
        </p>
      </header>

      {savedJobs.length > 0 ? (
        <ul className="flex list-none flex-col gap-3">
          {savedJobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </ul>
      ) : (
        <div className="surface-card flex flex-col items-center gap-2 p-10 text-center">
          <p className="font-heading text-base font-semibold text-white">
            No saved jobs yet
          </p>
          <p className="max-w-sm text-sm text-white/50">
            Tap the bookmark button on any job to keep it here for later.
          </p>
          <Link
            href="/browse-jobs"
            className="mt-2 text-sm font-medium text-[#8B85FF] transition-colors hover:text-white"
          >
            Browse open jobs
          </Link>
        </div>
      )}
    </div>
  )
}
