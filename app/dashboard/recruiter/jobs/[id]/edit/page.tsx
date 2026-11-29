import Link from "next/link"
import { notFound } from "next/navigation"

import { PageContainer, PageHeader } from "@/components/dashboard/page-shell"
import { getJob } from "@/lib/api/jobs"
import { requireRole } from "@/lib/dashboard"
import { EditJobForm } from "./EditJobForm"

type EditJobPageProps = {
  // Next 16: dynamic route params are async.
  params: Promise<{ id: string }>
}

const EditJobPage = async ({ params }: EditJobPageProps) => {
  const session = await requireRole("recruiter")
  const { id } = await params
  const job = await getJob(id)

  if (!job) notFound()
  // Recruiters may only edit their own posts.
  if (job.recruiterId !== session.user.id) notFound()

  return (
    <PageContainer>
      {/* Breadcrumb */}
      <nav className="mb-5 flex items-center gap-2 text-sm">
        <Link
          href="/dashboard/recruiter/jobs"
          className="text-white/40 transition-colors hover:text-white/70"
        >
          Manage Jobs
        </Link>
        <span aria-hidden className="text-white/20">
          /
        </span>
        <span className="text-white/80">Edit listing</span>
      </nav>

      <PageHeader
        title="Edit Job Post"
        subtitle={`Update the details for “${job.title}”. Changes go live as soon as you save.`}
      />

      <EditJobForm job={job} />
    </PageContainer>
  )
}

export default EditJobPage
