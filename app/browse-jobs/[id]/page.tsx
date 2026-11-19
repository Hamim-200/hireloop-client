// Job details — public page under Browse Jobs (header card, bento info grid,
// content sections, company overview sidebar).

import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { getJob } from "@/lib/api/jobs"

import { JobHeaderCard } from "./_components/job-header-card"
import { JobHighlights } from "./_components/job-highlights"
import { JobContentCard } from "./_components/job-content-card"
import { CompanyOverviewCard } from "./_components/company-overview-card"

export default async function JobDetailsPage({
  params,
}: {
  // Next 16: dynamic route params are async.
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const job = await getJob(id)

  if (!job) notFound()

  return (
    <main className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 sm:py-8">
      <Link
        href="/browse-jobs"
        className="inline-flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-white"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Back to jobs
      </Link>

      <div className="mt-4">
        <JobHeaderCard job={job} />
      </div>

      <div className="mt-6 flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-6">
        <div className="flex min-w-0 flex-col gap-6">
          <JobHighlights job={job} />
          <JobContentCard job={job} />
        </div>

        <div>
          <CompanyOverviewCard job={job} />
        </div>
      </div>
    </main>
  )
}
