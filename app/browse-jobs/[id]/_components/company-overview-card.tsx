// Sidebar "Company Overview" card from the Figma job details page:
// heading, banner, key-value rows, and a full-width action.
//
// The data model only has per-job fields today, so the rows use what the
// job document provides instead of company size/industry.

import Link from "next/link"

import { formatPosted } from "@/lib/formatters"
import type { JobDoc } from "@/lib/types/jobs"

const rowClass = "flex items-center justify-between gap-4 py-3.5"

export function CompanyOverviewCard({ job }: { job: JobDoc }) {
  const rows = [
    { label: "Company", value: job.companyName },
    { label: "Category", value: job.category },
    {
      label: "Location",
      value: `${job.location}${job.isRemote ? " (Remote)" : ""}`,
    },
    { label: "Posted", value: formatPosted(job.postedAt) },
    {
      label: "Applicants",
      value: `${job.applicants ?? 0}`,
    },
  ]

  return (
    <aside className="surface-card p-6">
      <h2 className="font-heading text-lg font-semibold tracking-[-0.01em] text-[#EDEDEF]">
        Company Overview
      </h2>

      {/* Banner — a gradient placeholder until a company image field exists */}
      <div className="mt-3 flex h-40 items-center justify-center rounded-xl bg-gradient-to-br from-[#5C53FE]/40 via-[#5C53FE]/10 to-transparent">
        <span className="font-heading text-5xl font-semibold text-white/60">
          {job.companyName.charAt(0)}
        </span>
      </div>

      <dl className="mt-5 divide-y divide-white/10">
        {rows.map(({ label, value }) => (
          <div key={label} className={rowClass}>
            <dt className="text-[13px] text-white/50">{label}</dt>
            <dd className="max-w-[65%] truncate text-right text-sm text-[#EDEDEF]">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <Link
        href="/browse-jobs"
        className="mt-5 flex h-11 w-full items-center justify-center rounded-lg bg-white text-[13px] font-medium text-[#0B0B0C] shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-colors hover:bg-white/90"
      >
        Browse similar jobs
      </Link>
    </aside>
  )
}
