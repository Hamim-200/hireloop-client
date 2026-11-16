"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { useSession, signOut } from "@/lib/auth-client"
import { Menu, X, LogOut } from "lucide-react"

/**
 * Public navbar, built from the Hireloop Figma design.
 */

const NAV_LINKS = [
  { label: "Browse Jobs", href: "/jobs" },
  { label: "Company", href: "/company" },
  { label: "Pricing", href: "/pricing" },
] as const

// Shared shell styles for the desktop pill, the mobile toggle and the panel
const SHELL =
  "border border-white/[0.07] bg-[#1a1a1f] shadow-[0_1px_2px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.04)]"

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Navbar() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const mobileNavRef = useRef<HTMLDivElement>(null)
  const { data: session } = useSession()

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
    <header className="sticky top-4 z-50 px-4 sm:px-6">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-7xl items-center justify-between gap-4"
      >
        <Link href="/" aria-label="Hireloop — home" className="shrink-0">
          <Image
            src="/logo.png"
            alt="Hireloop"
            width={840}
            height={270}
            priority
            className="h-11 w-auto"
          />
        </Link>

        {/* Desktop: pill with links, divider and auth actions */}
        <div
          className={cn(
            "hidden h-[68px] items-center gap-6 rounded-[8px] px-6 lg:flex",
            SHELL
          )}
        >
          <ul className="flex items-center gap-5">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={
                    isActive(pathname, link.href) ? "page" : undefined
                  }
                  className={cn(
                    "text-base leading-[1.8] text-[#ededef] transition-colors hover:text-white",
                    isActive(pathname, link.href) &&
                      "font-bold underline underline-offset-4"
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <span aria-hidden="true" className="h-px w-6 bg-[#a8a8a8]/40" />

          <div className="flex items-center gap-4">
            {session?.user ? (
              <>
                <span className="text-[#EDEDEF]">
                  Welcome, {session.user.name}
                </span>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex h-9 items-center justify-center gap-2 rounded-md border border-red-500/20 bg-red-500/10 px-3 text-sm font-medium text-red-400 transition-colors hover:border-red-500/40 hover:bg-red-500/20 hover:text-red-300"
                >
                  <LogOut className="size-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="flex h-[38px] items-center rounded-[8px] px-4 font-[family-name:var(--font-inter)] text-lg leading-[1.45] font-semibold text-[#645bff] transition-colors hover:bg-white/5"
                >
                  Sign In
                </Link>

                <Link
                  href="/sign-up"
                  className="flex h-[52px] items-center rounded-[8px] border border-[#090a15]/10 bg-[#5c53fe] px-4 font-[family-name:var(--font-instrument-sans)] text-lg leading-[1.45] font-medium text-[#ededef] shadow-[inset_0_3px_10px_rgba(255,255,255,0.2),0_2px_4px_rgba(0,0,0,0.03)] transition-colors hover:bg-[#645bff]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile: pill with a menu toggle plus a dropdown panel */}
        <div ref={mobileNavRef} className="relative lg:hidden">
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
            className={cn(
              "flex size-[52px] items-center justify-center rounded-[8px] text-[#ededef] transition-colors hover:text-white",
              SHELL
            )}
          >
            {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>

          <div
            id="mobile-nav"
            className={cn(
              "absolute top-[76px] right-0 flex w-72 flex-col gap-2 rounded-[12px] p-4 transition-all duration-200",
              SHELL,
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
                className={cn(
                  "rounded-[8px] px-3 py-2 text-base leading-[1.8] text-[#ededef] transition-colors hover:bg-white/5 hover:text-white",
                  isActive(pathname, link.href) &&
                    "font-bold underline underline-offset-4"
                )}
              >
                {link.label}
              </Link>
            ))}

            <span aria-hidden="true" className="h-px w-full bg-[#a8a8a8]/40" />

            {session?.user ? (
              <>
                <span className="text-[#EDEDEF]">
                  Welcome, {session.user.name}
                </span>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex h-9 items-center justify-center gap-2 rounded-md border border-red-500/20 bg-red-500/10 px-3 text-sm font-medium text-red-400 transition-colors hover:border-red-500/40 hover:bg-red-500/20 hover:text-red-300"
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
                  className="flex items-center justify-center rounded-[8px] px-4 py-2 font-[family-name:var(--font-inter)] text-lg leading-[1.45] font-semibold text-[#645bff] transition-colors hover:bg-white/5"
                >
                  Sign In
                </Link>

                <Link
                  href="/sign-up"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-[52px] items-center justify-center rounded-[8px] border border-[#090a15]/10 bg-[#5c53fe] px-4 font-[family-name:var(--font-instrument-sans)] text-lg leading-[1.45] font-medium text-[#ededef] shadow-[inset_0_3px_10px_rgba(255,255,255,0.2),0_2px_4px_rgba(0,0,0,0.03)] transition-colors hover:bg-[#645bff]"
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
