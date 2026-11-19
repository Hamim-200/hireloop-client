// The "Bento Info Grid" from the Figma job details page: four square
// corner info tiles with icon, uppercase label, and semibold value.

import { Banknote, Briefcase, CalendarDays, MapPin } from "lucide-react"

import { formatCompensation, formatDeadline } from "@/lib/formatters"
import type { JobDoc } from "@/lib/types/jobs"

export function JobHighlights({ job }: { job: JobDoc }) {
  const cells = [
    {
      label: "Salary range",
      value: formatCompensation(job),
      Icon: Banknote,
    },
    {
      label: "Location",
      value: `${job.location}${job.isRemote ? " (Remote)" : ""}`,
      Icon: MapPin,
    },
    { label: "Job type", value: job.jobType, Icon: Briefcase },
    // The data model has no "Experience" field yet, so the apply-by date
    // takes the fourth slot.
    {
      label: "Apply by",
      value: formatDeadline(job.deadline),
      Icon: CalendarDays,
    },
  ]

  return (
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cells.map(({ label, value, Icon }) => (
        <div key={label} className="surface-card p-5">
          <Icon aria-hidden className="size-5 text-[#C4C7C8]" />
          <dt className="mt-2.5 text-[13px] font-medium text-white/50">
            {label}
          </dt>
          <dd className="mt-1 text-sm font-semibold text-[#EDEDEF] capitalize sm:text-base">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
