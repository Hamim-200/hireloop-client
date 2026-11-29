"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { LogOut } from "lucide-react"

import { signOut } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type Role = "seeker" | "recruiter" | "admin"

const ROLE_LABELS: Record<Role, string> = {
  seeker: "Job Seeker",
  recruiter: "Recruiter",
  admin: "Admin",
}

const ROLE_STYLES: Record<Role, string> = {
  seeker: "border-white/10 bg-white/[0.06] text-white/70",
  recruiter: "border-[#5C53FE]/30 bg-[#5C53FE]/15 text-[#A6A1FF]",
  admin: "border-amber-400/30 bg-amber-400/15 text-amber-200",
}

type DashboardUser = {
  name?: string | null
  email?: string | null
  image?: string | null
  role?: Role | null
  premium?: boolean | null
}

/**
 * The single signed-in user card for the dashboard. It lives at the top of the
 * sidebar and is the only place account details are shown, so the dashboard
 * never renders duplicate user info.
 */
export function DashboardUserCard({
  user,
  className,
}: {
  user: DashboardUser
  className?: string
}) {
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  const role: Role = user.role ?? "seeker"
  const initial = user.name?.trim().charAt(0).toUpperCase() || "?"

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      await signOut()
    } finally {
      router.replace("/sign-in")
      router.refresh()
      setSigningOut(false)
    }
  }

  return (
    <div
      className={cn(
        "group/user relative overflow-hidden rounded-2xl border border-white/[0.09]",
        "bg-gradient-to-br from-[#5C53FE]/[0.13] via-[#181820] to-[#111113]",
        "p-3.5 shadow-[0_8px_30px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.06)]",
        "transition-all duration-300 hover:border-[#5C53FE]/30 hover:shadow-[0_8px_30px_rgba(92,83,254,0.09)]",
        className
      )}
    >
      {/* Decorative brand glow. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-12 -right-8 size-32 rounded-full bg-[#5C53FE]/20 blur-3xl transition-opacity duration-300 group-hover/user:bg-[#5C53FE]/30"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-12 -left-10 size-28 rounded-full bg-indigo-400/[0.07] blur-3xl"
      />

      <div className="relative flex min-w-0 items-center gap-3">
        {user.image ? (
          <Image
            src={user.image}
            alt=""
            width={42}
            height={42}
            unoptimized
            className="size-10 shrink-0 rounded-xl object-cover ring-2 ring-[#5C53FE]/30 ring-offset-2 ring-offset-[#17171D] transition-transform duration-300 group-hover/user:scale-105"
          />
        ) : (
          <span
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5C53FE]/30 to-[#5C53FE]/10 text-sm font-bold text-[#C0BCFF] ring-2 ring-[#5C53FE]/30 ring-offset-2 ring-offset-[#17171D]"
          >
            {initial}
          </span>
        )}

        <div className="flex min-w-0 flex-1 flex-col justify-center leading-tight">
          <span className="truncate text-[13px] font-semibold tracking-tight text-white">
            {user.name || "HireLoop user"}
          </span>
          {user.email ? (
            <span className="mt-1 truncate text-[11px] text-white/40">
              {user.email}
            </span>
          ) : null}
        </div>
      </div>

      <div className="relative mt-3.5 flex min-w-0 items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            className={cn(
              "inline-flex h-[21px] items-center rounded-md border px-2 text-[9px] font-bold tracking-[0.08em] uppercase",
              ROLE_STYLES[role]
            )}
          >
            {ROLE_LABELS[role]}
          </span>
          {user.premium ? (
            <span className="inline-flex h-[21px] items-center rounded-md border border-[#5C53FE]/35 bg-gradient-to-r from-[#5C53FE]/25 to-indigo-400/10 px-2 text-[9px] font-bold tracking-[0.1em] text-[#C7C4FF] uppercase">
              Pro
            </span>
          ) : null}
        </span>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 text-[10px] font-semibold text-white/50 shadow-sm transition-all duration-200 hover:border-red-400/25 hover:bg-red-400/10 hover:text-red-300 focus-visible:ring-2 focus-visible:ring-[#5C53FE]/60 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogOut aria-hidden className="size-3.5" />
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </div>
  )
}
