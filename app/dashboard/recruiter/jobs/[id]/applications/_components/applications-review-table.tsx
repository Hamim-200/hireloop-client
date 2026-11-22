"use client"

// Recruiter view of a job's applicants  - one row per application with the
// current status pill and a select to move the applicant along the pipeline.
// Status changes are persisted through PATCH /applications/:id.

import { useState } from "react"

import { ApplicationStatusSelect } from "@/components/shared/application-status-select"
import { StatusPill } from "@/components/shared/status-pill"
import { toast } from "@/components/ui/toast"
import { updateApplication } from "@/lib/api/applications"
import { formatRelativeTime } from "@/lib/formatters"
import {
  STATUS_META,
  type ApplicationRow,
  type ApplicationStatus,
} from "@/lib/types/applications"

const headerCellClass = "px-3 py-3 text-[12px] font-medium text-[#6E6E78]"

export function ApplicationsReviewTable({
  applications,
}: {
  applications: readonly ApplicationRow[]
}) {
  const [statuses, setStatuses] = useState<Record<string, ApplicationStatus>>(
    () =>
      Object.fromEntries(
        applications.map((application) => [application._id, application.status])
      )
  )
  const [pendingId, setPendingId] = useState<string | null>(null)

  const handleStatusChange = async (id: string, status: ApplicationStatus) => {
    setPendingId(id)

    try {
      const result = await updateApplication(id, { status })

      if (result?.matchedCount) {
        setStatuses((prev) => ({ ...prev, [id]: status }))
        toast.add({
          type: "success",
          title: "Status updated",
          description: `Applicant moved to ${STATUS_META[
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
    <div className="overflow-x-auto">
      <table className="w-full min-w-3xl table-fixed text-left">
        <colgroup>
          <col className="w-[34%]" />
          <col className="w-[18%]" />
          <col className="w-[16%]" />
          <col />
        </colgroup>

        <thead>
          <tr className="border-b border-white/10">
            <th scope="col" className={headerCellClass}>
              Applicant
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
          </tr>
        </thead>

        <tbody>
          {applications.map((application) => {
            const status = statuses[application._id] ?? application.status

            return (
              <tr
                key={application._id}
                className="border-b border-white/5 transition-colors last:border-b-0 hover:bg-white/[0.03]"
              >
                <td className="px-3 py-3.5">
                  <span className="block truncate text-[13px] font-medium text-[#EDEDEF]">
                    {application.email}
                  </span>
                </td>

                <td className="px-3 py-3.5 text-[13px] text-[#A0A0AB]">
                  {formatRelativeTime(application.appliedAt)}
                </td>

                <td className="px-3 py-3.5">
                  <StatusPill status={status} />
                </td>

                <td className="px-3 py-3.5">
                  <ApplicationStatusSelect
                    value={status}
                    disabled={pendingId === application._id}
                    onChange={(next) =>
                      handleStatusChange(application._id, next)
                    }
                  />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
