"use client"

// The My Applications UI — from the Figma "Seeker / My Applications":
// header with Active/Archived segmented toggle + Export PDF, a four-cell
// stats bento, and a table of applications with status pills.
//
// Loaded with real applications from `GET /applications?applicantId=…`; the
// Active/Archived tabs filter the soft-delete `archived` flag and the archive
// buttons PATCH that flag back to the API.

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Archive,
  ArchiveRestore,
  Download,
  ExternalLink,
  Loader2,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { formatRelativeTime } from "@/lib/formatters"
import {
  STATUS_META,
  type ApplicationRow,
  type ApplicationStatus,
} from "@/lib/types/applications"
import { updateApplication } from "@/lib/api/applications"
import { toast } from "@/components/ui/toast"

const cardShadow =
  "shadow-[0_1px_2px_rgba(0,0,0,0.35)] shadow-[inset_0_1px_rgba(255,255,255,0.035)]"

/** Status pill: colored border + text on a 10% tint of the same color. */
function StatusPill({ status }: { status: ApplicationStatus }) {
  const { label, color } = STATUS_META[status] ?? STATUS_META.applied
  return (
    <span
      className="inline-flex h-[22px] items-center rounded-full border px-2.5 text-xs font-medium whitespace-nowrap"
      style={{
        color,
        borderColor: `${color}66`,
        backgroundColor: `${color}1A`,
      }}
    >
      {label}
    </span>
  )
}

// Avatar tile palette from the Figma rows (32×32, radius 4).
const AVATAR_TILES = [
  { bg: "#222228", fg: "#EDEDEF" },
  { bg: "#474746", fg: "#EDEDEF" },
  { bg: "#C6C6C7", fg: "#2F3131" },
]

const headerCellClass = "px-3 py-3 text-[12px] font-medium text-white/40"

const stats = [
  { label: "Total Applied", tone: "text-[#EDEDEF]" },
  { label: "Shortlisted", tone: "text-[#EDEDEF]" },
  { label: "Interviews", tone: "text-[#F59E0B]" },
  { label: "Success Rate", tone: "text-[#22C55E]" },
]

type Tab = "active" | "archived"

export function ApplicationsBoard({
  applications,
}: {
  applications: readonly ApplicationRow[]
}) {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>("active")
  const [pendingId, setPendingId] = useState<string | null>(null)

  const activeCount = applications.filter((app) => !app.archived).length
  const archivedCount = applications.length - activeCount

  const rows = useMemo(
    () =>
      applications.filter((app) =>
        tab === "active" ? !app.archived : app.archived
      ),
    [applications, tab]
  )

  const count = (status: ApplicationStatus) =>
    applications.filter((app) => app.status === status).length

  const statValues = [
    String(applications.length),
    String(count("shortlisted")),
    String(count("interview")),
    `${Math.round((count("offered") / Math.max(applications.length, 1)) * 100)}%`,
  ]

  const handleArchive = async (application: ApplicationRow) => {
    setPendingId(application._id)
    try {
      const result = await updateApplication(application._id, {
        archived: !application.archived,
      })

      if (result?.matchedCount) {
        toast.add({
          title: application.archived
            ? "Application restored"
            : "Application archived",
          description: application.archived
            ? "It is back in your active applications."
            : "It has been moved to your archive.",
        })
        router.refresh()
      } else {
        toast.add({
          type: "error",
          title: "Could not update application",
          description: result?.error ?? "Please try again in a moment.",
        })
      }
    } finally {
      setPendingId(null)
    }
  }

  // Export PDF uses the browser's print pipeline — "Save as PDF" in the
  // print dialog produces a real file without pulling in a PDF library.
  const handleExport = () => {
    window.print()
  }

  return (
    <div>
      {/* Page header + right-side controls */}
      <header className="flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div>
          <h1 className="font-heading text-[22px] font-semibold tracking-[-0.02em] text-[#EDEDEF]">
            My Applications
          </h1>
          <p className="mt-1 text-[13px] text-white/50">
            Track your job applications and interview progress in real-time.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Active / Archived segmented toggle */}
          <div
            role="tablist"
            aria-label="Filter applications"
            className="flex rounded-lg border border-white/10 bg-white/[0.04] p-1"
          >
            {(["active", "archived"] as const).map((value) => {
              const total = value === "active" ? activeCount : archivedCount
              return (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={tab === value}
                  onClick={() => setTab(value)}
                  className={cn(
                    "h-8 rounded-md px-3 text-[13px] transition-colors",
                    tab === value
                      ? "bg-white/[0.08] text-[#EDEDEF]"
                      : "text-white/50 hover:text-[#EDEDEF]"
                  )}
                >
                  {value === "active" ? "Active" : "Archived"} ({total})
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={handleExport}
            className={cn(
              "flex h-[38px] items-center gap-2 rounded-lg bg-white px-4 text-[13px] font-medium text-[#0B0B0C] transition-colors hover:bg-white/90",
              cardShadow
            )}
          >
            <Download aria-hidden className="size-3.5" />
            Export PDF
          </button>
        </div>
      </header>

      {/* Stats bento */}
      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, tone }, index) => (
          <div
            key={label}
            className="rounded-xl border border-white/10 bg-white/[0.03] px-5 py-4"
          >
            <dt className="text-[13px] text-white/50">{label}</dt>
            <dd
              className={cn(
                "mt-2 text-[26px] leading-8 font-semibold tracking-[-0.02em]",
                tone
              )}
            >
              {statValues[index]}
            </dd>
          </div>
        ))}
      </dl>

      {/* Applications table */}
      <section className="surface-card mt-6 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-3xl table-fixed text-left">
            <colgroup>
              <col className="w-[32%]" />
              <col className="w-[18%]" />
              <col className="w-[16%]" />
              <col className="w-[16%]" />
              <col />
            </colgroup>

            <thead>
              <tr className="bg-white/[0.02]">
                <th scope="col" className={cn(headerCellClass, "pl-4")}>
                  Job Title
                </th>
                <th scope="col" className={headerCellClass}>
                  Company
                </th>
                <th scope="col" className={headerCellClass}>
                  Applied
                </th>
                <th scope="col" className={headerCellClass}>
                  Status
                </th>
                <th
                  scope="col"
                  className={cn(headerCellClass, "pr-4 text-right")}
                >
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {rows.map((app, index) => {
                const tile = AVATAR_TILES[index % AVATAR_TILES.length]
                const busy = pendingId === app._id

                return (
                  <tr key={app._id} className="h-16 border-t border-white/10">
                    <td className="pl-4">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden
                          className="flex size-8 shrink-0 items-center justify-center rounded-[4px] text-[13px] font-medium"
                          style={{ backgroundColor: tile.bg, color: tile.fg }}
                        >
                          {app.companyName.charAt(0)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-[#EDEDEF]">
                            {app.jobTitle}
                          </p>
                          <p className="truncate text-xs text-white/50">
                            {app.jobType} •{" "}
                            {app.isRemote ? "Remote" : "On-site"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="truncate pr-3 text-[13px] text-[#EDEDEF]">
                      {app.companyName}
                    </td>
                    <td className="pr-3 text-[13px] whitespace-nowrap text-white/50">
                      {formatRelativeTime(app.appliedAt)}
                    </td>
                    <td className="pr-3">
                      <StatusPill status={app.status} />
                    </td>
                    <td className="pr-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/browse-jobs/${app.jobId}`}
                          className="inline-flex items-center gap-1 text-[13px] text-white/70 transition-colors hover:text-white"
                        >
                          Details
                          <ExternalLink aria-hidden className="size-3" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleArchive(app)}
                          disabled={busy}
                          aria-label={
                            app.archived
                              ? `Restore ${app.jobTitle}`
                              : `Archive ${app.jobTitle}`
                          }
                          title={
                            app.archived ? "Restore application" : "Archive"
                          }
                          className="inline-flex size-7 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] text-white/50 transition-colors hover:border-white/20 hover:text-white disabled:opacity-50"
                        >
                          {busy ? (
                            <Loader2
                              aria-hidden
                              className="size-3.5 animate-spin"
                            />
                          ) : app.archived ? (
                            <ArchiveRestore aria-hidden className="size-3.5" />
                          ) : (
                            <Archive aria-hidden className="size-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}

              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-[13px] text-white/40"
                  >
                    <p>
                      {applications.length === 0
                        ? "You haven't applied to any jobs yet."
                        : `No ${tab} applications.`}
                    </p>
                    {applications.length === 0 ? (
                      <Link
                        href="/browse-jobs"
                        className="mt-2 inline-block font-medium text-[#8B85FF] transition-colors hover:text-white"
                      >
                        Browse open jobs
                      </Link>
                    ) : null}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4">
          <p className="text-[13px] text-white/50">
            Showing {rows.length} of {applications.length} application
            {applications.length === 1 ? "" : "s"}
          </p>
          <p className="text-[13px] text-white/40">
            {tab === "active" ? "Active applications" : "Archived applications"}
          </p>
        </div>
      </section>
    </div>
  )
}
