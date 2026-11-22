const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

/**
 * Premium flag for a user, as stored by the payments endpoint (free by
 * default). Never throws - a failed lookup is treated as "not premium" so the
 * apply gate degrades to a normal application instead of blocking.
 *
 * This module is safe to import from client components; the admin user list
 * (which needs the server-only Mongo client) lives in `lib/api/users-server`.
 */
export const getUserPremiumById = async (userId: string): Promise<boolean> => {
  try {
    const res = await fetch(
      `${BASE_URL}/users/${encodeURIComponent(userId)}/premium`,
      { cache: "no-store" }
    )
    if (!res.ok) return false
    const data = await res.json()
    return Boolean(data?.premium)
  } catch {
    return false
  }
}
