"use server"

import { unstable_rethrow } from "next/navigation"

import { authFetch, protectedMutation } from "@/lib/core/server"
import type { JobFormData, JobRow } from "@/lib/types/jobs"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

// Job writes go through the session-token-protected Express routes (part 6):
// the API derives the owner from the verified token, so `recruiterId` is never
// sent from the browser.

/** Jobs owned by the signed-in recruiter (Manage Jobs table). */
export const getMyJobs = async (): Promise<JobRow[]> => {
  try {
    const res = await authFetch(`${BASE_URL}/jobs/mine`)
    if (!res.ok) return []
    return res.json()
  } catch (error) {
    // `authFetch` redirects to /unauthorized on 401/403 by throwing Next's
    // redirect error — let that through instead of returning an empty list.
    unstable_rethrow(error)
    return []
  }
}

/**
 * Create a job. Returns the HTTP status alongside the body so the form can
 * tell a plan-limit rejection (402 + `upgrade: true`) from a real failure.
 */
export const createJob = async (data: JobFormData) => {
  const res = await protectedMutation(`${BASE_URL}/jobs`, "POST", data)
  const body = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, ...body }
}

/** Update the form-owned fields of an existing job. */
export const updateJob = async (jobId: string, data: JobFormData) => {
  const res = await protectedMutation(
    `${BASE_URL}/jobs/${encodeURIComponent(jobId)}`,
    "PATCH",
    data
  )
  return res.json()
}

export const deleteJob = async (jobId: string) => {
  const res = await protectedMutation(
    `${BASE_URL}/jobs/${encodeURIComponent(jobId)}`,
    "DELETE"
  )

  return res.json()
}
