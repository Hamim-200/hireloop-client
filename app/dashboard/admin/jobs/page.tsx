// Admin job overview - every post across the platform, who owns it, and how
// many applicants it has attracted. Reached from the admin sidebar's Jobs item.

import Link from "next/link"
import { ExternalLink } from "lucide-react"

import { PageContainer, PageHeader } from "@/components/dashboard/page-shell"
import { getJobs } from "@/lib/api/jobs"
import { getUsers } from "@/lib/api/users-server"
import { requireRole } from "@/lib/dashboard"
import { formatDeadline, formatPosted } from "@/lib/formatters"
import type { JobStatus } from "@/lib/types/jobs"
import { cn } from "@/lib/utils"

const cardShadow =
  "shadow-[0_1px_2px_rgba(0,0,0,0.35)] shadow-[inset_0_1px_rgba(255,255,255,0.035)]"

const headerCellClass =
  "px-3 py-3 text-[11px] font-medium tracking-wide text-[#6E6E78] uppercase"

const statusStyles: Record<JobStatus, string> = {
  active: "border-emerald-400/30 bg-emerald-400/15 text-emerald-300",
  expired: "border-white/10 bg-white/5 text-white/50",
}

export default async function AdminJobsPage() {
  await requireRole("admin")

  const [jobs, users] = await Promise.all([getJobs(), getUsers()])
  const userById = new Map(users.map((user) => [user.id, user]))

  const active = jobs.filter(
    (job) => (job.status ?? "active") === "active"
  ).length
  const applicants = jobs.reduce(
    (total, job) => total + (job.applicants ?? 0),
    0
  )
  const recruiters = new Set(jobs.map((job) => job.recruiterId).filter(Boolean))
    .size

  const stats = [
    { label: "Total jobs", value: String(jobs.length) },
    { label: "Active listings", value: String(active) },
    { label: "Total applicants", value: String(applicants) },
    { label: "Hiring recruiters", value: String(recruiters) },
  ]

  return (
    <PageContainer width="wide">
      <PageHeader
        title="Job Listings"
        subtitle="Every job post across the platform, its owner, and its applicant activity."
      />

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value }) => (
          <div key={label} className={cn("surface-card px-5 py-4", cardShadow)}>
            <dt className="text-[13px] text-white/50">{label}</dt>
            <dd className="mt-2 text-[26px] leading-8 font-semibold text-[#EDEDEF]">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <section
        className={cn(
          "mt-6 overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]",
          cardShadow
        )}
      >
        {jobs.length === 0 ? (
          <p className="p-10 text-center text-sm text-white/50">
            No job posts have been created yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-4xl table-fixed text-left">
              <colgroup>
                <col className="w-[24%]" />
                <col className="w-[16%]" />
                <col className="w-[16%]" />
                <col className="w-[10%]" />
                <col className="w-[10%]" />
                <col className="w-[10%]" />
                <col />
              </colgroup>

              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02]">
                  <th scope="col" className={headerCellClass}>
                    Job
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Company
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Recruiter
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Type
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Applicants
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Status
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Posted
                  </th>
                </tr>
              </thead>

              <tbody>
                {jobs.map((job) => {
                  const status = job.status ?? "active"
                  const recruiter = job.recruiterId
                    ? userById.get(job.recruiterId)
                    : undefined

                  return (
                    <tr
                      key={job._id}
                      className="border-b border-white/5 transition-colors last:border-b-0 hover:bg-white/[0.03]"
                    >
                      <td className="px-3 py-3.5">
                        <Link
                          href={`/browse-jobs/${job._id}`}
                          className="flex min-w-0 items-center gap-2 text-[13px] font-medium text-[#EDEDEF] transition-colors hover:text-white"
                        >
                          <span className="truncate">{job.title}</span>
                          <ExternalLink
                            aria-hidden
                            className="size-3 shrink-0 text-white/40"
                          />
                        </Link>
                        <span className="block truncate text-xs text-white/40">
                          {job.category}
                        </span>
                      </td>

                      <td className="px-3 py-3.5">
                        <span className="block truncate text-[13px] text-[#A0A0AB]">
                          {job.companyName}
                        </span>
                      </td>

                      <td className="px-3 py-3.5">
                        {recruiter ? (
                          <div className="flex min-w-0 flex-col">
                            <span className="truncate text-[13px] text-[#EDEDEF]">
                              {recruiter.name}
                            </span>
                            <span className="truncate text-xs text-white/40">
                              {recruiter.email}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[13px] text-white/40">
                            Unassigned
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3.5">
                        <span className="inline-flex items-center rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs text-white/80 capitalize">
                          {job.jobType}
                        </span>
                      </td>

                      <td className="px-3 py-3.5 text-[13px] text-[#A0A0AB]">
                        {job.applicants ?? 0}
                      </td>

                      <td className="px-3 py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize",
                            statusStyles[status]
                          )}
                        >
                          {status}
                        </span>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <span className="text-[13px] text-[#EDEDEF]">
                          {formatPosted(job.postedAt)}
                        </span>
                        <span className="block text-xs text-white/40">
                          Closes {formatDeadline(job.deadline)}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PageContainer>
  )
}
