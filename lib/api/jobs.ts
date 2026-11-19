import type { JobDoc, JobRow } from "@/lib/types/jobs"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

/**
 * List jobs, optionally filtered. `query` is a URL query string such as
 * `q=design&jobType=full-time`; the backend owns the filtering rules.
 */
export const getJobs = async (query = ""): Promise<JobRow[]> => {
  const suffix = query ? `?${query.replace(/^\?/, "")}` : ""
  try {
    const res = await fetch(`${BASE_URL}/jobs${suffix}`, {
      // Job listings change whenever a recruiter posts or edits — never cache.
      cache: "no-store",
    })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}

/** Fetch one job by id (detail/edit pages). Returns null when not found. */
export const getJob = async (id: string): Promise<JobDoc | null> => {
  try {
    const res = await fetch(`${BASE_URL}/jobs/${id}`, { cache: "no-store" })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

// Alias matching the reference repo's naming — same behaviour.
export const getJobById = getJob
