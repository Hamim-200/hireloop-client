"use client"

// Local "Saved Jobs" store. Bookmarks live in localStorage (there is no
// bookmarks endpoint yet), exposed through a small external store so the
// detail-page button and the Saved Jobs page stay in sync.

import { useMemo, useSyncExternalStore } from "react"

export const SAVED_JOBS_KEY = "hireloop:saved-jobs"
export const SAVED_JOBS_EVENT = "hireloop:saved-jobs-change"

const parseSavedJobs = (raw: string): string[] => {
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(String) : []
  } catch {
    return []
  }
}

export const readSavedJobs = (): string[] => {
  if (typeof window === "undefined") return []
  return parseSavedJobs(localStorage.getItem(SAVED_JOBS_KEY) ?? "[]")
}

// Same-tab toggles dispatch a custom event; other tabs fire `storage`.
const subscribeSavedJobs = (onChange: () => void) => {
  window.addEventListener("storage", onChange)
  window.addEventListener(SAVED_JOBS_EVENT, onChange)
  return () => {
    window.removeEventListener("storage", onChange)
    window.removeEventListener(SAVED_JOBS_EVENT, onChange)
  }
}

const getSavedJobsSnapshot = () =>
  typeof window === "undefined"
    ? "[]"
    : (localStorage.getItem(SAVED_JOBS_KEY) ?? "[]")

const getSavedJobsServerSnapshot = () => "[]"

/** Saved job ids, hydrated safely (empty during SSR, real values client-side). */
export function useSavedJobIds(): string[] {
  const raw = useSyncExternalStore(
    subscribeSavedJobs,
    getSavedJobsSnapshot,
    getSavedJobsServerSnapshot
  )

  return useMemo(() => parseSavedJobs(raw), [raw])
}

/** Toggle a bookmark. Returns whether the job is saved after the change. */
export function toggleSavedJob(jobId: string): boolean {
  const current = readSavedJobs()
  const next = current.includes(jobId)
    ? current.filter((id) => id !== jobId)
    : [...current, jobId]

  localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(next))
  window.dispatchEvent(new Event(SAVED_JOBS_EVENT))
  return next.includes(jobId)
}
