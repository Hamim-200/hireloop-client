// Roles mirror the `user.additionalFields.role` enum in `lib/auth.ts`, plus
// the palette/labels used by the admin User Management table.

export type UserRole = "seeker" | "recruiter" | "admin"

/** Role pill labels + Figma "Admin / Manage Users" palette. */
export const ROLE_META: Record<UserRole, { label: string; color: string }> = {
  seeker: { label: "Seeker", color: "#A1A4AA" },
  recruiter: { label: "Recruiter", color: "#8F88FF" },
  admin: { label: "Admin", color: "#F59E0B" },
}

/** All roles, in privilege order. */
export const USER_ROLES = Object.keys(ROLE_META) as UserRole[]

// One row of the admin User Management table (a safe subset of the stored
// better-auth user document  - never the password/account records).
export type UserRow = {
  id: string
  name: string
  email: string
  role: UserRole
  /** Account creation timestamp (ISO)  - rendered as "Oct 12, 2023". */
  createdAt: string
  /** Suspended flag; absent on accounts created before banning existed. */
  banned?: boolean
}
