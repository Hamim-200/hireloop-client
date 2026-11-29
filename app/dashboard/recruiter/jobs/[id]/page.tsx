import { notFound, redirect } from "next/navigation"

import { getJob } from "@/lib/api/jobs"

type JobDetailPageProps = {
  // Next 16: dynamic route params are async.
  params: Promise<{ id: string }>
}

// The recruiter jobs table links straight to the edit and applicants views, so
// a bare detail URL is just an alias. Keep the route from the reference repo
// working by sending it somewhere useful.
const JobDetailPage = async ({ params }: JobDetailPageProps) => {
  const { id } = await params
  const job = await getJob(id)

  if (!job) notFound()

  redirect(`/dashboard/recruiter/jobs/${id}/edit`)
}

export default JobDetailPage
