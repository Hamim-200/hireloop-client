// Applications overview for recruiters - every applicant across the jobs
// they can manage, with inline status changes. Reached from the sidebar's
// "Applications" item; per-job review lives under
// dashboard/recruiter/jobs/[id]/applications.

import { PageContainer, PageHeader } from "@/components/dashboard/page-shell"
import { getMyJobs } from "@/lib/actions/jobs"
import { getApplications } from "@/lib/api/applications"
import { requireRole } from "@/lib/dashboard"
import { RecruiterApplicationsBoard } from "./_components/recruiter-applications-board"

export default async function RecruiterApplicationsPage() {
  await requireRole("recruiter")
  // Both endpoints are token-scoped: the API only returns this recruiter's
  // jobs and the applications submitted to those jobs.
  const [jobs, applications] = await Promise.all([
    getMyJobs(),
    getApplications(),
  ])

  return (
    <PageContainer width="wide">
      <PageHeader
        title="Applications"
        subtitle={`Review candidates across your ${jobs.length} job ${
          jobs.length === 1 ? "post" : "posts"
        } and move them through the hiring pipeline.`}
      />

      <RecruiterApplicationsBoard
        applications={applications}
        jobCount={jobs.length}
      />
    </PageContainer>
  )
}
