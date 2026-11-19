// Browse Jobs — public listing of available jobs.
//
// Server component: jobs are fetched server-side and filtered by the URL
// search params (q, location, jobType, category, isRemote). The search bar
// and sidebar filters push those params, so search, filtering and pagination
// state all live in the URL.

import Link from "next/link"

import { getJobs } from "@/lib/api/jobs"
import JobCard from "@/app/components/JobCard"

import { JobSearchBar } from "./_components/job-search-bar"
import { JobFiltersPanel } from "./_components/job-filters-panel"

type SearchParams = Promise<Record<string, string | string[] | undefined>>

/** First value of a possibly-repeated query param. */
const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value

export default async function BrowseJobsPage({
    searchParams,
}: {
    searchParams: SearchParams
}) {
    const params = await searchParams

    const q = first(params.q)?.trim()
    const location = first(params.location)?.trim()
    const jobType = first(params.jobType)
    const category = first(params.category)
    const isRemote =
        first(params.isRemote) === "remote" || first(params.isRemote) === "true"
            ? "remote"
            : undefined

    // Build the backend query from the URL params.
    const query = new URLSearchParams()
    if (q) query.set("q", q)
    if (location) query.set("location", location)
    if (jobType) query.set("jobType", jobType)
    if (category) query.set("category", category)
    if (isRemote) query.set("isRemote", isRemote)
    const currentQuery = query.toString()

    // Filtered list for display + unfiltered list for stable facet counts.
    const [jobs, allJobs] = await Promise.all([getJobs(currentQuery), getJobs()])

    return (
        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
            {/* Page heading */}
            <header className="mb-6">
                <p className="text-xs font-medium tracking-wide text-[#8B85FF] uppercase">
                    Public job board
                </p>
                <h1 className="mt-1 font-heading text-[28px] leading-[1.15] font-bold tracking-[-0.02em] text-white">
                    Browse Jobs
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm text-white/60">
                    Search curated openings from companies across the network and find the
                    role that fits you.
                </p>
            </header>

            <JobSearchBar
                defaultQuery={q ?? ""}
                defaultLocation={location ?? ""}
                currentQuery={currentQuery}
            />

            <div className="mt-6 flex flex-col gap-6 lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
                <aside>
                    <JobFiltersPanel
                        jobs={allJobs}
                        selected={{ jobType, category, isRemote }}
                        currentQuery={currentQuery}
                    />
                </aside>

                <section>
                    <h2 className="font-heading text-lg font-semibold tracking-[-0.01em] text-[#EDEDEF]">
                        Found {jobs.length} professional job{jobs.length === 1 ? "" : "s"}
                    </h2>

                    <ul className="mt-4 flex list-none flex-col gap-3">
                        {jobs.map((job) => (
                            <JobCard key={job._id} job={job} />
                        ))}
                    </ul>

                    {jobs.length === 0 ? (
                        <div className="surface-card mt-4 flex flex-col items-center gap-2 p-10 text-center">
                            <p className="font-heading text-base font-semibold text-white">
                                No jobs match your current search
                            </p>
                            <p className="max-w-sm text-sm text-white/50">
                                Try a broader keyword or clear a filter to see more openings.
                            </p>
                            <Link
                                href="/browse-jobs"
                                className="mt-2 text-sm font-medium text-[#8B85FF] transition-colors hover:text-white"
                            >
                                Clear all filters
                            </Link>
                        </div>
                    ) : null}
                </section>
            </div>
        </main>
    )
}
