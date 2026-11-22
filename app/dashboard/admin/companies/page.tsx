// Admin company overview - companies are derived from their job posts until
// a dedicated company collection exists. Reached from the admin sidebar's
// Companies item.

import Link from "next/link"
import { ExternalLink } from "lucide-react"

import { PageContainer, PageHeader } from "@/components/dashboard/page-shell"
import { getJobs } from "@/lib/api/jobs"
import { summarizeCompanies } from "@/lib/companies"
import { requireRole } from "@/lib/dashboard"
import { formatPosted } from "@/lib/formatters"
import { cn } from "@/lib/utils"

const cardShadow =
  "shadow-[0_1px_2px_rgba(0,0,0,0.35)] shadow-[inset_0_1px_rgba(255,255,255,0.035)]"

const headerCellClass =
  "px-3 py-3 text-[11px] font-medium tracking-wide text-[#6E6E78] uppercase"

export default async function AdminCompaniesPage() {
  await requireRole("admin")

  const jobs = await getJobs()
  const companies = summarizeCompanies(jobs)

  const totalJobs = companies.reduce(
    (total, company) => total + company.jobs,
    0
  )
  const totalApplicants = companies.reduce(
    (total, company) => total + company.applicants,
    0
  )
  const hiring = companies.filter((company) => company.activeJobs > 0).length

  const stats = [
    { label: "Companies", value: String(companies.length) },
    { label: "Total job posts", value: String(totalJobs) },
    { label: "Actively hiring", value: String(hiring) },
    { label: "Total applicants", value: String(totalApplicants) },
  ]

  return (
    <PageContainer width="wide">
      <PageHeader
        title="Companies"
        subtitle="Every company with a job post on HireLoop, grouped from the live listings."
      />

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value }) => (
          <div key={label} className={cn("surface-card px-5 py-4", cardShadow)}>
            <dt className="text-[13px] text-white/50">{label}</dt>
            <dd className="mt-2 text-[26px] leading-8 font-semibold text-[#EDEDEF]">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <section
        className={cn(
          "mt-6 overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]",
          cardShadow
        )}
      >
        {companies.length === 0 ? (
          <p className="p-10 text-center text-sm text-white/50">
            No companies have posted a job yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-3xl table-fixed text-left">
              <colgroup>
                <col className="w-[28%]" />
                <col className="w-[14%]" />
                <col className="w-[14%]" />
                <col className="w-[28%]" />
                <col />
              </colgroup>

              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02]">
                  <th scope="col" className={headerCellClass}>
                    Company
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Job posts
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Applicants
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Locations
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Latest post
                  </th>
                </tr>
              </thead>

              <tbody>
                {companies.map((company) => (
                  <tr
                    key={company.name}
                    className="border-b border-white/5 transition-colors last:border-b-0 hover:bg-white/[0.03]"
                  >
                    <td className="px-3 py-3.5">
                      <Link
                        href={`/browse-jobs?q=${encodeURIComponent(
                          company.name
                        )}`}
                        className="flex min-w-0 items-center gap-3"
                      >
                        <span
                          aria-hidden
                          className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#5C53FE]/15 text-xs font-semibold text-[#8B85FF]"
                        >
                          {company.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="truncate text-[13px] font-medium text-[#EDEDEF] transition-colors hover:text-white">
                          {company.name}
                        </span>
                        <ExternalLink
                          aria-hidden
                          className="size-3 shrink-0 text-white/30"
                        />
                      </Link>
                    </td>

                    <td className="px-3 py-3.5 text-[13px] text-[#A0A0AB]">
                      {company.jobs}
                      {company.activeJobs !== company.jobs ? (
                        <span className="ml-1 text-xs text-white/40">
                          ({company.activeJobs} active)
                        </span>
                      ) : null}
                    </td>

                    <td className="px-3 py-3.5 text-[13px] text-[#A0A0AB]">
                      {company.applicants}
                    </td>

                    <td className="px-3 py-3.5">
                      <span className="block truncate text-[13px] text-[#A0A0AB]">
                        {company.locations.length
                          ? company.locations.slice(0, 2).join(", ") +
                            (company.locations.length > 2
                              ? ` +${company.locations.length - 2}`
                              : "")
                          : "—"}
                      </span>
                    </td>

                    <td className="px-3 py-3.5 text-[13px] whitespace-nowrap text-[#A0A0AB]">
                      {formatPosted(company.latestPostedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PageContainer>
  )
}
