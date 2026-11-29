"use server"

import { protectedMutation } from "@/lib/core/server"
import type { UserRole } from "@/lib/types/user"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

/**
 * Persist a user's role through the Express admin endpoint. The request is
 * authenticated with the signed-in admin's session token (part 6), and the
 * API rejects it with 401/403 unless that account really is an admin.
 */
export const updateUserRole = async (userId: string, role: UserRole) => {
  const res = await protectedMutation(
    `${BASE_URL}/users/${encodeURIComponent(userId)}/role`,
    "PATCH",
    { role }
  )

  return res.json()
}
