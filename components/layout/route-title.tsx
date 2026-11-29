"use client"

import { usePathname } from "next/navigation"
import { useSyncExternalStore } from "react"

/**
 * Owns the browser tab title for every route: `Hireloop | <pathname>`, with
 * the landing page shown as `Hireloop | Home`.
 *
 * Returning a `<title>` element (rather than mutating `document.title` in an
 * effect) lets React 19 hoist it into `<head>` and keep it in sync on both
 * full loads and client-side navigation. The live `window.location.pathname`
 * is read through `useSyncExternalStore` so the title is still correct if the
 * router context is not ready on the very first render.
 */
const routeTitle = (pathname: string | null) =>
  !pathname || pathname === "/" ? "Hireloop | Home" : `Hireloop | ${pathname}`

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
