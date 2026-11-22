// Applications review  - recruiter page for one job's applicants, reached from
// the "View applications" link on each row of the Manage Jobs table.
//
// Data comes from GET /applications?jobId=...; each status change is persisted
// with PATCH /applications/:id.

import Link from "next/link"
import { notFound } from "next/navigation"

import { PageContainer, PageHeader } from "@/components/dashboard/page-shell"
import { getApplications } from "@/lib/api/applications"
import { getJob } from "@/lib/api/jobs"
import { requireRole } from "@/lib/dashboard"
import { ApplicationsReviewTable } from "./_components/applications-review-table"

export default async function JobApplicationsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await requireRole("recruiter")
  const { id } = await params

  const job = await getJob(id)
  if (!job) notFound()
  // Older jobs have no owner  - keep those reviewable by any recruiter.
  if (job.recruiterId && job.recruiterId !== session.user.id) notFound()

  const applications = await getApplications(`jobId=${encodeURIComponent(id)}`)

  return (
    <PageContainer width="wide">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm">
        <Link
          href="/dashboard/recruiter/jobs"
          className="text-white/50 transition-colors hover:text-white"
        >
          Manage Jobs
        </Link>
        <span aria-hidden className="text-white/30">
          /
        </span>
        <span className="max-w-64 truncate text-white/90">{job.title}</span>
        <span aria-hidden className="text-white/30">
          /
        </span>
        <span className="text-white/50">Applications</span>
      </nav>

      <PageHeader
        title="Job Applications"
        subtitle={`Review applicants for ${job.title} at ${job.companyName} and update their hiring status.`}
      />

      {applications.length > 0 ? (
        <section className="surface-card overflow-hidden">
          <ApplicationsReviewTable applications={applications} />
        </section>
      ) : (
        <section className="surface-card p-10 text-center text-sm text-white/50">
          No applications yet for this job.
        </section>
      )}
    </PageContainer>
  )
}
