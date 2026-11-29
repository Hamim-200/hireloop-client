"use client"

import { usePathname } from "next/navigation"
import { useSyncExternalStore } from "react"

/**
 * Owns the browser tab title for every route: `HireLoop | <Page name>`.
 *
 * The title is a short human name ("Dashboard", "Pricing", "Manage Jobs") —
 * never the raw pathname. Dynamic routes are matched by pattern and unknown
 * routes fall back to a humanised last segment.
 *
 * Returning a `<title>` element (rather than mutating `document.title` in an
 * effect) lets React 19 hoist it into `<head>` and keep it in sync on both
 * full loads and client-side navigation. The live `window.location.pathname`
 * is read through `useSyncExternalStore` so the title is still correct if the
 * router context is not ready on the very first render.
 */
const BRAND = "HireLoop"

const STATIC_TITLES: Record<string, string> = {
  "/": "Home",
  "/browse-jobs": "Browse Jobs",
  "/company": "Company",
  "/pricing": "Pricing",
  "/payment": "Payment",
  "/sign-in": "Sign In",
  "/sign-up": "Sign Up",
  "/unauthorized": "Unauthorized",
  "/checkout": "Checkout",
  "/checkout/success": "Checkout",

  "/dashboard": "Dashboard",
  "/dashboard/seeker": "Dashboard",
  "/dashboard/seeker/applications": "My Applications",
  "/dashboard/seeker/saved-jobs": "Saved Jobs",
  "/dashboard/seeker/billing": "Billing",
  "/dashboard/seeker/settings": "Settings",

  // The recruiter dashboard folder is intentionally misspelled — both the
  // misspelled and correctly spelled URLs should read "Dashboard".
  "/dashboard/recrutier": "Dashboard",
  "/dashboard/recruiter": "Dashboard",
  "/dashboard/recruiter/my-company": "My Company",
  "/dashboard/recruiter/jobs": "Manage Jobs",
  "/dashboard/recruiter/jobs/new": "Post a Job",
  "/dashboard/recruiter/applications": "Applications",
  "/dashboard/recruiter/settings": "Settings",

  "/dashboard/admin": "Dashboard",
  "/dashboard/admin/users": "Users",
  "/dashboard/admin/companies": "Companies",
  "/dashboard/admin/jobs": "Jobs",
  "/dashboard/admin/payments": "Payments",
  "/dashboard/admin/settings": "Settings",
}

const DYNAMIC_TITLES: Array<[RegExp, string]> = [
  [/^\/browse-jobs\/[^/]+$/, "Job Details"],
  [/^\/dashboard\/recruiter\/jobs\/[^/]+\/edit$/, "Edit Job"],
  [/^\/dashboard\/recruiter\/jobs\/[^/]+\/applications$/, "Job Applications"],
  [/^\/dashboard\/recruiter\/jobs\/[^/]+$/, "Job Details"],
]

const humanize = (segment: string) =>
  segment.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())

const routeTitle = (pathname: string | null) => {
  if (!pathname || pathname === "/") return `${BRAND} | Home`

  const path = pathname.replace(/\/+$/, "") || "/"
  const staticTitle = STATIC_TITLES[path]
  if (staticTitle) return `${BRAND} | ${staticTitle}`

  for (const [pattern, title] of DYNAMIC_TITLES) {
    if (pattern.test(path)) return `${BRAND} | ${title}`
  }

  const lastSegment = path.split("/").filter(Boolean).pop() ?? "Home"
  return `${BRAND} | ${humanize(lastSegment)}`
}

const subscribe = () => () => {}

export function RouteTitle() {
  const pathname = usePathname()
  const locationPath = useSyncExternalStore(
    subscribe,
    () => window.location.pathname,
    () => pathname
  )

  return <title>{routeTitle(locationPath ?? pathname)}</title>
}
