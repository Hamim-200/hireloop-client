// My Applications — seeker dashboard page (stats bento + applications table).
//
// Applications are stored as snapshots at apply time, so this page needs no
// join with the jobs collection: it fetches the seeker's documents directly.

import { PageContainer } from "@/components/dashboard/page-shell"
import { requireRole } from "@/lib/dashboard"
import { getApplications } from "@/lib/api/applications"

import { ApplicationsBoard } from "./_components/applications-board"

export default async function MyApplicationsPage() {
  const session = await requireRole("seeker")
  const applications = await getApplications(
    `applicantId=${encodeURIComponent(session.user.id)}`
  )

  return (
    <PageContainer width="wide">
      <ApplicationsBoard applications={applications} />
    </PageContainer>
  )
}
