"use client"

// Recruiter applications overview: search + status filter, pipeline stats,
// and a table with inline status updates. Every row links to the per-job
// review page for the full applicant context.

import { useMemo, useState } from "react"
import Link from "next/link"
import { ExternalLink, Search } from "lucide-react"

import { ApplicationStatusSelect } from "@/components/shared/application-status-select"
import { StatusPill } from "@/components/shared/status-pill"
import { toast } from "@/components/ui/toast"
import { updateApplication } from "@/lib/api/applications"
import { formatRelativeTime } from "@/lib/formatters"
import {
  APPLICATION_STATUSES,
  STATUS_META,
  type ApplicationRow,
  type ApplicationStatus,
} from "@/lib/types/applications"
import { cn } from "@/lib/utils"

const cardShadow =
  "shadow-[0_1px_2px_rgba(0,0,0,0.35)] shadow-[inset_0_1px_rgba(255,255,255,0.035)]"

const headerCellClass = "px-3 py-3 text-[12px] font-medium text-[#6E6E78]"

const STATUS_FILTERS = ["all", ...APPLICATION_STATUSES] as const
type StatusFilter = (typeof STATUS_FILTERS)[number]

const STATUS_FILTER_LABELS: Record<StatusFilter, string> = {
  all: "All statuses",
  ...Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [status, STATUS_META[status].label])
  ),
} as Record<StatusFilter, string>

export function RecruiterApplicationsBoard({
  applications,
  jobCount,
}: {
  applications: readonly ApplicationRow[]
  jobCount: number
}) {
  const [statuses, setStatuses] = useState<Record<string, ApplicationStatus>>(
    () =>
      Object.fromEntries(
        applications.map((application) => [application._id, application.status])
      )
  )
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [pendingId, setPendingId] = useState<string | null>(null)

  const currentStatus = (application: ApplicationRow) =>
    statuses[application._id] ?? application.status

  const visibleApplications = useMemo(
    () =>
      applications
        .filter(
          (application) =>
            statusFilter === "all" ||
            (statuses[application._id] ?? application.status) === statusFilter
        )
        .filter((application) =>
          `${application.email} ${application.jobTitle} ${application.companyName}`
            .toLowerCase()
            .includes(search.trim().toLowerCase())
        ),
    [applications, statuses, statusFilter, search]
  )

  const count = (status: ApplicationStatus) =>
    applications.filter((application) => currentStatus(application) === status)
      .length

  const stats = [
    { label: "Total applicants", value: applications.length },
    { label: "In review", value: count("review") },
    { label: "Interviews", value: count("interview") },
    { label: "Offered", value: count("offered") },
  ]

  const handleStatusChange = async (
    application: ApplicationRow,
    status: ApplicationStatus
  ) => {
    if (status === currentStatus(application)) return

    setPendingId(application._id)
    try {
      const result = await updateApplication(application._id, {
        status,
      })

      if (result?.matchedCount) {
        setStatuses((prev) => ({
          ...prev,
          [application._id]: status,
        }))
        toast.add({
          type: "success",
          title: "Status updated",
          description: `${application.email} moved to ${STATUS_META[
            status
          ].label.toLowerCase()}.`,
        })
      } else {
        toast.add({
          type: "error",
          title: "Could not update status",
          description:
            result?.error ?? "The application was not found. Please retry.",
        })
      }
    } catch {
      toast.add({
        type: "error",
        title: "Could not update status",
        description: "The server could not be reached. Please try again.",
      })
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div>
      {/* Pipeline stats */}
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

      {/* Toolbar */}
      <div className="mt-6 mb-4 flex flex-wrap items-center gap-3">
        <label className="relative flex h-10 min-w-56 flex-1 items-center sm:max-w-72">
          <Search
            aria-hidden
            className="absolute left-3 size-4 text-[#A0A0AB]"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search applicant, job or company..."
            className="surface-field h-full w-full rounded-lg pr-3 pl-9 text-[13px] text-[#EDEDEF] placeholder:text-[#A0A0AB]"
          />
        </label>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as StatusFilter)
          }
          className="surface-field h-10 rounded-lg px-3 text-[13px] text-[#EDEDEF]"
        >
          {STATUS_FILTERS.map((filter) => (
            <option key={filter} value={filter} className="bg-[#1A1A1F]">
              {STATUS_FILTER_LABELS[filter]}
            </option>
          ))}
        </select>
      </div>

      {/* Applications table */}
      <section
        className={cn(
          "overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]",
          cardShadow
        )}
      >
        {visibleApplications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <p className="font-heading text-lg font-semibold text-white">
              {applications.length === 0
                ? "No applications yet"
                : "No applications match your filters"}
            </p>
            <p className="max-w-sm text-sm text-white/60">
              {applications.length === 0
                ? jobCount === 0
                  ? "Publish a job to start receiving applications."
                  : "Candidates who apply to your job posts will appear here."
                : "Try a different search term or status filter."}
            </p>
            {applications.length === 0 ? (
              <Link
                href={
                  jobCount === 0
                    ? "/dashboard/recruiter/jobs/new"
                    : "/dashboard/recruiter/jobs"
                }
                className="mt-2 inline-flex h-9 items-center rounded-lg bg-[#5C53FE] px-4 text-sm font-medium text-white transition-colors hover:bg-[#6D64FF]"
              >
                {jobCount === 0 ? "Post your first job" : "Manage jobs"}
              </Link>
            ) : null}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-4xl table-fixed text-left">
              <colgroup>
                <col className="w-[22%]" />
                <col className="w-[26%]" />
                <col className="w-[14%]" />
                <col className="w-[13%]" />
                <col className="w-[16%]" />
                <col />
              </colgroup>

              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02]">
                  <th scope="col" className={headerCellClass}>
                    Applicant
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Job
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Applied
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Status
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Update status
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Review
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleApplications.map((application) => {
                  const status = currentStatus(application)
                  const busy = pendingId === application._id

                  return (
                    <tr
                      key={application._id}
                      className="border-b border-white/5 transition-colors last:border-b-0 hover:bg-white/[0.03]"
                    >
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden
                            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#222228] text-xs font-semibold text-[#EDEDEF]"
                          >
                            {application.email.charAt(0).toUpperCase()}
                          </span>
                          <span className="block truncate text-[13px] font-medium text-[#EDEDEF]">
                            {application.email}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-[13px] font-medium text-[#EDEDEF]">
                            {application.jobTitle}
                          </span>
                          <span className="truncate text-xs text-white/50">
                            {application.companyName}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 text-[13px] whitespace-nowrap text-[#A0A0AB]">
                        {formatRelativeTime(application.appliedAt)}
                      </td>

                      <td className="px-3 py-3.5">
                        <StatusPill status={status} />
                      </td>

                      <td className="px-3 py-3.5">
                        <ApplicationStatusSelect
                          value={status}
                          disabled={busy}
                          onChange={(next) =>
                            handleStatusChange(application, next)
                          }
                        />
                      </td>

                      <td className="px-3 py-3.5">
                        <Link
                          href={`/dashboard/recruiter/jobs/${application.jobId}/applications`}
                          className="inline-flex items-center gap-1 text-[13px] text-white/70 transition-colors hover:text-white"
                        >
                          View
                          <ExternalLink aria-hidden className="size-3" />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {visibleApplications.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4">
            <p className="text-[13px] text-white/50">
              Showing {visibleApplications.length} of {applications.length}{" "}
              application
              {applications.length === 1 ? "" : "s"}
            </p>
            <p className="text-[13px] text-white/40">
              {jobCount} job{jobCount === 1 ? "" : "s"} in scope
            </p>
          </div>
        ) : null}
      </section>
    </div>
  )
}
