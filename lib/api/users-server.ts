import "server-only"

import { db } from "@/lib/db"
import { ROLE_META, type UserRole, type UserRow } from "@/lib/types/user"

/** Subset of the better-auth `user` document the admin table needs. */
type UserDoc = {
  _id: unknown
  name?: string
  email?: string
  role?: string
  createdAt?: Date | string
  banned?: boolean
}

/** better-auth stores `role` as a plain string - coerce to the known union. */
const toUserRole = (role: string | undefined): UserRole =>
  role && role in ROLE_META ? (role as UserRole) : "seeker"

/**
 * All users for the admin User Management table.
 *
 * Read straight from the shared Mongo client rather than better-auth's admin
 * plugin: the plugin redefines `user.role` as a non-input field, which would
 * silently drop the role chosen on sign-up (seeker/recruiter/admin). Only the
 * display-safe fields are projected - passwords live in `account`, not here.
 */
export const getUsers = async (): Promise<UserRow[]> => {
  const users = await db
    .collection<UserDoc>("user")
    .find(
      {},
      {
        projection: {
          name: 1,
          email: 1,
          role: 1,
          createdAt: 1,
          banned: 1,
        },
      }
    )
    .sort({ name: 1 })
    .toArray()

  return users.map((user) => ({
    id: String(user._id),
    name: user.name ?? "Unnamed user",
    email: user.email ?? "",
    role: toUserRole(user.role),
    createdAt: new Date(user.createdAt ?? Date.now()).toISOString(),
    banned: Boolean(user.banned),
  }))
}
