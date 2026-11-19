import { PageContainer } from "@/components/dashboard/page-shell"
import { requireRole } from "@/lib/dashboard"
import { getJobs } from "@/lib/api/jobs"

import { SavedJobsList } from "./_components/saved-jobs-list"

export default async function SavedJobsPage() {
  await requireRole("seeker")
  const jobs = await getJobs()

  return (
    <PageContainer width="wide">
      <SavedJobsList jobs={jobs} />
    </PageContainer>
  )
}
