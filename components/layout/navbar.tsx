"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { useSession, signOut } from "@/lib/auth-client"
import { Menu, X, LogOut } from "lucide-react"

/**
 * Public navbar — minimal sticky bar: hairline border, blurred canvas,
 * quiet links and one accent button.
 */

const NAV_LINKS = [
  { label: "Browse Jobs", href: "/browse-jobs" },
  { label: "Company", href: "/company" },
  { label: "Pricing", href: "/pricing" },
] as const

const linkClass =
  "text-sm text-white/60 transition-colors hover:text-white aria-[current=page]:text-white"

// Role → dashboard home. Recruiter maps to the intentionally misspelled
// folder (`recrutier`) — see AGENTS.md.
const DASHBOARD_HREFS: Record<string, string> = {
  seeker: "/dashboard/seeker",
  recruiter: "/dashboard/recrutier",
  admin: "/dashboard/admin",
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Navbar() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const mobileNavRef = useRef<HTMLDivElement>(null)
  const { data: session } = useSession()

  // Where "Dashboard" should send the signed-in user, based on their role.
  const dashboardHref = session?.user
    ? (DASHBOARD_HREFS[session.user.role as string] ?? "/dashboard/seeker")
    : null

  // Close the menu when clicking anywhere outside of it
  useEffect(() => {
    if (!menuOpen) return

    function onPointerDown(event: PointerEvent) {
      if (!mobileNavRef.current?.contains(event.target as Node))
        setMenuOpen(false)
    }

    window.addEventListener("pointerdown", onPointerDown)
    return () => window.removeEventListener("pointerdown", onPointerDown)
  }, [menuOpen])

  // The dashboard has its own sidebar chrome — the public navbar stays out of it.
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/"))
    return null

  const handleSignOut = async () => {
    await signOut()
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#0A0A0B]/80 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <Link href="/" aria-label="Hireloop — home" className="shrink-0">
          <Image
            src="/logo.png"
            alt="Hireloop"
            width={840}
            height={270}
            priority
            className="h-8 w-auto"
          />
        </Link>

        {/* Desktop links + auth actions */}
        <div className="hidden items-center gap-8 lg:flex">
          <ul className="flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={
                    isActive(pathname, link.href) ? "page" : undefined
                  }
                  className={linkClass}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            {session?.user && dashboardHref ? (
              <>
                <Link
                  href={dashboardHref}
                  aria-current={
                    isActive(pathname, dashboardHref) ? "page" : undefined
                  }
                  className={linkClass}
                >
                  Dashboard
                </Link>
                <span className="max-w-40 truncate text-sm text-white/60">
                  {session.user.name}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex h-9 items-center gap-2 rounded-lg px-3 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white"
                >
                  <LogOut className="size-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="flex h-9 items-center rounded-lg px-3 text-sm text-white/60 transition-colors hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="flex h-9 items-center rounded-lg bg-[#5C53FE] px-4 text-sm font-medium text-white transition-colors hover:bg-[#6D64FF]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile: menu toggle plus a dropdown panel */}
        <div ref={mobileNavRef} className="relative lg:hidden">
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
            className="flex size-10 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/5 hover:text-white"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>

          <div
            id="mobile-nav"
            className={cn(
              "absolute top-12 right-0 flex w-64 flex-col gap-1 rounded-xl border border-white/10 bg-[#101012] p-2 shadow-xl transition-all duration-200",
              menuOpen
                ? "visible translate-y-0 opacity-100"
                : "invisible -translate-y-2 opacity-0"
            )}
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                aria-current={
                  isActive(pathname, link.href) ? "page" : undefined
                }
                className="rounded-lg px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white aria-[current=page]:text-white"
              >
                {link.label}
              </Link>
            ))}

            <div className="my-1 h-px bg-white/10" />

            {session?.user && dashboardHref ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMenuOpen(false)}
                  aria-current={
                    isActive(pathname, dashboardHref) ? "page" : undefined
                  }
                  className="rounded-lg px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white aria-[current=page]:text-white"
                >
                  Dashboard
                </Link>
                <span className="truncate px-3 py-2 text-sm text-white/60">
                  {session.user.name}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white"
                >
                  <LogOut className="size-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-10 items-center justify-center rounded-lg bg-[#5C53FE] text-sm font-medium text-white transition-colors hover:bg-[#6D64FF]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}
