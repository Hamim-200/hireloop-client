import type { JobFormData } from "@/app/components/JobForm"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

/** A job document as stored by the backend: form fields + server-owned fields. */
export type JobDoc = JobFormData & {
  _id: string
  applicants?: number
  status?: string
  /** ISO date the job was published at (set by the backend on create). */
  postedAt?: string
}

export const getJobs = async () => {
  const res = await fetch(`${BASE_URL}/jobs`)
  return res.json()
}

/** Fetch one job by id (edit page). Returns null when not found. */
export const getJob = async (id: string): Promise<JobDoc | null> => {
  const res = await fetch(`${BASE_URL}/jobs/${id}`)
  if (!res.ok) return null
  return res.json()
}
