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
    const res = await fetch(`${BASE_URL}/applications${suffix}`, {
      cache: "no-store",
    })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}

/** Number of applications matching a filter, e.g. `applicantId=<userId>`. */
export const getApplicationsCount = async (query = ""): Promise<number> => {
  const suffix = query ? `?${query.replace(/^\?/, "")}` : ""
  try {
    const res = await fetch(`${BASE_URL}/applications/count${suffix}`, {
      cache: "no-store",
    })
    if (!res.ok) return 0
    const data = await res.json()
    return typeof data?.count === "number" ? data.count : 0
  } catch {
    return 0
  }
}

export const createApplication = async (data: ApplicationFormData) => {
  const res = await fetch(`${BASE_URL}/applications`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(data),
  })
  return res.json()
}

/** Archive or restore an application (Active / Archived toggle). */
export const updateApplication = async (
  applicationId: string,
  updates: Partial<Pick<ApplicationRow, "archived" | "status">>
) => {
  const res = await fetch(`${BASE_URL}/applications/${applicationId}`, {
    method: "PATCH",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(updates),
  })
  return res.json()
}
