import "server-only"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import type { UserRole } from "@/lib/types/user"

// Server-side auth helpers for the token-verified Express API (part 6).
//
// better-auth keeps the session token in the shared `session` collection.
// Every request to the API forwards it as `Authorization: Bearer <token>`, so
// the API never has to trust ids supplied by the browser. 401/403 responses
// bounce the user to /unauthorized instead of surfacing a raw API error.

/** Current better-auth session, or null when signed out. */
export const getSession = async () => {
  return auth.api.getSession({ headers: await headers() })
}

/** Session token for the API; redirects when the user is not signed in. */
export const getToken = async () => {
  const session = await getSession()
  if (!session?.session?.token) {
    redirect("/unauthorized")
  }
  return session.session.token
}

/** Authenticated GET against the Express API. */
export const authFetch = async (api: string, init?: RequestInit) => {
  const token = await getToken()
  const res = await fetch(api, {
    ...init,
    headers: {
      ...init?.headers,
      authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  })

  if (res.status === 401 || res.status === 403) {
    redirect("/unauthorized")
  }
  return res
}

/** Authenticated mutation (POST/PATCH/DELETE) against the Express API. */
export const protectedMutation = async (
  api: string,
  method: string,
  data?: unknown
) => {
  const token = await getToken()
  const res = await fetch(api, {
    method,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: data === undefined ? null : JSON.stringify(data),
  })

  if (res.status === 401 || res.status === 403) {
    redirect("/unauthorized")
  }
  return res
}

/** Server-side guard for a dashboard area. */
export const requireRole = async (role: UserRole) => {
  const session = await getSession()

  if (!session) redirect("/unauthorized")
  // `session.user.role` is typed as UserRole, but guard against bad DB values.
  if (session.user.role !== role) redirect("/unauthorized")

  return session
}
