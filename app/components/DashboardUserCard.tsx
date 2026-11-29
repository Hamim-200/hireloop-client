import Image from "next/image"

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
 * Boxed signed-in user summary — avatar, name, email and role. Used in the
 * dashboard top bar and the sidebar footer so both stay visually consistent.
 */
export function DashboardUserCard({
  user,
  variant = "compact",
  className,
}: {
  user: DashboardUser
  /** "panel" fills the sidebar footer; "compact" sits in the top bar. */
  variant?: "compact" | "panel"
  className?: string
}) {
  const role: Role = user.role ?? "seeker"
  const initial = user.name?.trim().charAt(0).toUpperCase() || "?"
  const isPanel = variant === "panel"

  return (
    <div
      className={cn(
        "relative flex items-center gap-3 overflow-hidden rounded-xl border border-white/10",
        "bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-2.5",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_30px_-18px_rgba(0,0,0,0.9)]",
        isPanel ? "w-full" : "max-w-[280px] min-w-0",
        className
      )}
    >
      {/* Soft brand glow, purely decorative. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-8 -right-8 size-20 rounded-full bg-[#5C53FE]/20 blur-2xl"
      />

      {user.image ? (
        <Image
          src={user.image}
          alt=""
          width={40}
          height={40}
          unoptimized
          className="relative size-10 shrink-0 rounded-full object-cover ring-2 ring-[#5C53FE]/30"
        />
      ) : (
        <span
          aria-hidden
          className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-[#5C53FE]/15 text-sm font-semibold text-[#8B85FF] ring-2 ring-[#5C53FE]/30"
        >
          {initial}
        </span>
      )}

      <div className="relative flex min-w-0 flex-1 flex-col leading-tight">
        <span className="truncate text-sm font-semibold text-[#EDEDEF]">
          {user.name || "HireLoop user"}
        </span>
        {user.email ? (
          <span className="mt-0.5 truncate text-[11px] text-white/45">
            {user.email}
          </span>
        ) : null}
        <span className="mt-1.5 flex min-w-0 items-center gap-1.5">
          <span
            className={cn(
              "inline-flex h-[18px] items-center rounded-full border px-1.5 text-[10px] font-semibold tracking-wide uppercase",
              ROLE_STYLES[role]
            )}
          >
            {ROLE_LABELS[role]}
          </span>
          {user.premium ? (
            <span className="inline-flex h-[18px] items-center rounded-full border border-[#5C53FE]/40 bg-[#5C53FE]/20 px-1.5 text-[10px] font-semibold tracking-wide text-[#C7C4FF] uppercase">
              Pro
            </span>
          ) : null}
        </span>
      </div>
    </div>
  )
}
