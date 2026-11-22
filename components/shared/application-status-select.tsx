"use client"

// Native select for moving an application along the hiring pipeline. Rendering
// only  - persistence is the caller's responsibility (the recruiter review
// table wires the status update).

import { cn } from "@/lib/utils"
import {
  APPLICATION_STATUSES,
  STATUS_META,
  type ApplicationStatus,
} from "@/lib/types/applications"

export function ApplicationStatusSelect({
  value,
  onChange,
  disabled = false,
  className,
}: {
  value: ApplicationStatus
  onChange: (status: ApplicationStatus) => void
  disabled?: boolean
  className?: string
}) {
  return (
    <select
      aria-label="Update application status"
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as ApplicationStatus)}
      className={cn(
        "surface-field h-9 rounded-md px-2.5 text-[13px] text-[#EDEDEF] capitalize disabled:opacity-50",
        className
      )}
    >
      {APPLICATION_STATUSES.map((status) => (
        <option key={status} value={status} className="bg-[#1A1A1F]">
          {STATUS_META[status].label}
        </option>
      ))}
    </select>
  )
}
