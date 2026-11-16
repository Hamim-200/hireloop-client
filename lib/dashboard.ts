import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"

export type Role = "seeker" | "recruiter" | "admin"

// Per-role dashboard home. The recruiter folder is misspelled (`recrutier`)
// on purpose — keep URLs consistent with it (see AGENTS.md).
const roleHome: Record<Role, string> = {
  seeker: "/dashboard/seeker",
  recruiter: "/dashboard/recrutier",
  admin: "/dashboard/admin",
}

/**
 * Server-side guard for dashboard pages. Sends signed-out users to sign-in
 * and bounces users without the required role back to their own dashboard.
 */
export async function requireRole(role: Role) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) redirect("/sign-in")
  // `session.user.role` is typed as Role, but guard against bad DB values.
  if (session.user.role !== role) {
    redirect(roleHome[session.user.role as Role] ?? "/dashboard/seeker")
  }

  return session
}
