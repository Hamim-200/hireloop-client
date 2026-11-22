// Recruiter "My Company" - a read-only company overview derived from the
// recruiter's own job posts (there is no company collection yet). Reached
// from the recruiter sidebar.

import Link from "next/link"
import { Building2, ExternalLink, Plus } from "lucide-react"

import { PageContainer, PageHeader } from "@/components/dashboard/page-shell"
import { getJobs } from "@/lib/api/jobs"
import { summarizeCompanies } from "@/lib/companies"
import { requireRole } from "@/lib/dashboard"
import { formatPosted } from "@/lib/formatters"
import { cn } from "@/lib/utils"

export default async function MyCompanyPage() {
  const session = await requireRole("recruiter")
  const jobs = await getJobs(
    `recruiterId=${encodeURIComponent(session.user.id)}`
  )
  const companies = summarizeCompanies(jobs)

  return (
    <PageContainer width="wide">
      <PageHeader
        title="My Company"
        subtitle="The companies behind your job posts, with their hiring activity."
        action={
          <Link
            href="/dashboard/recruiter/jobs/new"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#5C53FE] px-4 text-sm font-medium text-white transition-colors hover:bg-[#6D64FF]"
          >
            <Plus aria-hidden className="size-4" />
            New job post
          </Link>
        }
      />

      {companies.length === 0 ? (
        <section className="surface-card flex flex-col items-center gap-3 px-6 py-16 text-center">
          <span
            aria-hidden
            className="flex size-12 items-center justify-center rounded-xl bg-[#5C53FE]/15 text-[#8B85FF]"
          >
            <Building2 className="size-5" />
          </span>
          <p className="font-heading text-lg font-semibold text-white">
            No company profile yet
          </p>
          <p className="max-w-sm text-sm text-white/60">
            Your company appears here automatically once you publish your first
            job post.
          </p>
          <Link
            href="/dashboard/recruiter/jobs/new"
            className="mt-2 inline-flex h-9 items-center gap-2 rounded-lg bg-[#5C53FE] px-4 text-sm font-medium text-white transition-colors hover:bg-[#6D64FF]"
          >
            <Plus aria-hidden className="size-4" />
            Post your first job
          </Link>
        </section>
      ) : (
        <ul className="grid list-none gap-4 sm:grid-cols-2">
          {companies.map((company) => (
            <li
              key={company.name}
              className={cn(
                "surface-card p-6",
                "shadow-[0_1px_2px_rgba(0,0,0,0.35)] shadow-[inset_0_1px_rgba(255,255,255,0.035)]"
              )}
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#5C53FE]/15 text-sm font-semibold text-[#8B85FF]"
                >
                  {company.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-heading text-base font-semibold text-white">
                    {company.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-white/40">
                    {company.locations.length
                      ? company.locations.slice(0, 2).join(" · ")
                      : "Location not listed"}
                  </p>
                </div>
              </div>

              <dl className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <dt className="text-[11px] text-white/40">Job posts</dt>
                  <dd className="mt-0.5 text-lg font-semibold text-[#EDEDEF]">
                    {company.jobs}
                  </dd>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <dt className="text-[11px] text-white/40">Active</dt>
                  <dd className="mt-0.5 text-lg font-semibold text-[#EDEDEF]">
                    {company.activeJobs}
                  </dd>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <dt className="text-[11px] text-white/40">Applicants</dt>
                  <dd className="mt-0.5 text-lg font-semibold text-[#EDEDEF]">
                    {company.applicants}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="text-xs text-white/40">
                  {formatPosted(company.latestPostedAt)}
                </span>
                <Link
                  href={`/browse-jobs?q=${encodeURIComponent(company.name)}`}
                  className="inline-flex items-center gap-1 text-[13px] text-white/70 transition-colors hover:text-white"
                >
                  View jobs
                  <ExternalLink aria-hidden className="size-3" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PageContainer>
  )
}
