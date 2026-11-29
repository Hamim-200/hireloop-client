import Link from "next/link"
import { notFound } from "next/navigation"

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
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-0">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-sm">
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

      {/* Page heading */}
      <header className="mb-8">
        <h1 className="font-heading text-[28px] leading-[1.15] font-bold tracking-[-0.02em] text-white">
          Edit Job Post
        </h1>
        <p className="mt-1.5 text-sm text-white/60">
          Update the details for “{job.title}”. Changes go live as soon as you
          save.
        </p>
      </header>

      <EditJobForm job={job} />
    </div>
  )
}

export default EditJobPage
