import Link from "next/link"
import { ArrowUpRight, MapPin } from "lucide-react"

import type { JobRow } from "@/lib/types/jobs"
import { formatCompensation, formatDeadline } from "@/lib/formatters"

const chipClass =
  "inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs capitalize text-white/70"

/** Public job listing card — the whole card links to the job details page. */
export default function JobCard({ job }: { job: JobRow }) {
  return (
    <li className="surface-card group transition-colors hover:border-white/20 hover:bg-white/[0.05]">
      <Link
        href={`/browse-jobs/${job._id}`}
        className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
      >
        <div className="flex min-w-0 items-start gap-4">
          <span
            aria-hidden
            className="brand-chip flex size-11 shrink-0 items-center justify-center rounded-lg font-heading text-lg font-semibold"
          >
            {job.companyName.charAt(0)}
          </span>

          <div className="min-w-0">
            <h3 className="truncate font-heading text-lg font-semibold tracking-[-0.01em] text-[#EDEDEF] transition-colors group-hover:text-white">
              {job.title}
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/50">
              <span className="truncate">{job.companyName}</span>
              <span className="flex items-center gap-1">
                <MapPin aria-hidden className="size-3.5" />
                {job.location}
                {job.isRemote ? " (Remote)" : ""}
              </span>
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className={chipClass}>{job.jobType}</span>
              <span className={chipClass}>{job.category}</span>
              {job.isRemote ? <span className={chipClass}>Remote</span> : null}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-end justify-between gap-5 sm:flex-col sm:items-end sm:gap-2">
          <div className="text-left sm:text-right">
            <p className="text-sm font-medium text-[#EDEDEF]">
              {formatCompensation(job)}
            </p>
            <p className="mt-0.5 text-xs text-white/40">
              Apply by {formatDeadline(job.deadline)}
            </p>
          </div>
          <span
            aria-hidden
            className="flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/50 transition-colors group-hover:border-[#5C53FE]/50 group-hover:text-white"
          >
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </Link>
    </li>
  )
}
