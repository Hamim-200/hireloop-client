// Applications overview for recruiters - every applicant across the jobs
// they can manage, with inline status changes. Reached from the sidebar's
// "Applications" item; per-job review lives under
// dashboard/recruiter/jobs/[id]/applications.

import { PageContainer, PageHeader } from "@/components/dashboard/page-shell"
import { getApplications } from "@/lib/api/applications"
import { getJobs } from "@/lib/api/jobs"
import { requireRole } from "@/lib/dashboard"
import { RecruiterApplicationsBoard } from "./_components/recruiter-applications-board"

export default async function RecruiterApplicationsPage() {
  const session = await requireRole("recruiter")
  const query = `recruiterId=${encodeURIComponent(session.user.id)}`

  const [jobs, applications] = await Promise.all([
    getJobs(query),
    getApplications(query),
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
