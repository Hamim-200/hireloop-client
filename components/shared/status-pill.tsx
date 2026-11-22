// Application status pill  - shared by the seeker My Applications table and
// the recruiter applications review table so both use one palette.

import { Pill } from "@/components/shared/pill"
import { STATUS_META, type ApplicationStatus } from "@/lib/types/applications"

export function StatusPill({ status }: { status: ApplicationStatus }) {
  const { label, color } = STATUS_META[status] ?? STATUS_META.applied
  return <Pill label={label} color={color} />
}
