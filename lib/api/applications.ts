"use server"

// Applications data access (part 6): every call carries the signed-in
// session's bearer token, and the Express API scopes results by that token's
// role (seekers see only their own applications, recruiters only their jobs).

import { unstable_rethrow } from "next/navigation"

import { authFetch, protectedMutation } from "@/lib/core/server"
import type {
  ApplicationFormData,
  ApplicationRow,
} from "@/lib/types/applications"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

/** List applications. `query` matches the backend filters, e.g.
 * `applicantId=<userId>&jobId=<jobId>`. */
export const getApplications = async (
  query = ""
): Promise<ApplicationRow[]> => {
  const suffix = query ? `?${query.replace(/^\?/, "")}` : ""
  try {
    const res = await authFetch(`${BASE_URL}/applications${suffix}`)
    if (!res.ok) return []
    return res.json()
  } catch (error) {
    // `authFetch` redirects to /unauthorized on 401/403 by throwing Next's
    // redirect error — let that through instead of returning an empty list.
    unstable_rethrow(error)
    return []
  }
}

/** Number of applications matching a filter, e.g. `applicantId=<userId>`. */
export const getApplicationsCount = async (query = ""): Promise<number> => {
  const suffix = query ? `?${query.replace(/^\?/, "")}` : ""
  try {
    const res = await authFetch(`${BASE_URL}/applications/count${suffix}`)
    if (!res.ok) return 0
    const data = await res.json()
    return typeof data?.count === "number" ? data.count : 0
  } catch (error) {
    unstable_rethrow(error)
    return 0
  }
}

export const createApplication = async (data: ApplicationFormData) => {
  const res = await protectedMutation(`${BASE_URL}/applications`, "POST", data)
  return res.json()
}

/** Archive or restore an application (Active / Archived toggle). */
export const updateApplication = async (
  applicationId: string,
  updates: Partial<Pick<ApplicationRow, "archived" | "status">>
) => {
  const res = await protectedMutation(
    `${BASE_URL}/applications/${encodeURIComponent(applicationId)}`,
    "PATCH",
    updates
  )
  return res.json()
}
