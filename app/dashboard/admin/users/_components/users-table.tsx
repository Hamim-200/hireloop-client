"use client"

// Admin User Management table  - toolbar (search by name/email + role filter +
// Export List), then a high-density table (avatar + name, email, role pill,
// join date, status pill, role select).
//
// Role changes are persisted with `updateUserRole`; the local map exists so
// the row updates immediately after the API confirms the write.

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Download, Loader2, Search } from "lucide-react"

import { Pill } from "@/components/shared/pill"
import { RolePill } from "@/components/shared/role-pill"
import { UserRoleSelect } from "@/components/shared/user-role-select"
import { toast } from "@/components/ui/toast"
import { updateUserRole } from "@/lib/actions/users"
import { formatDeadline } from "@/lib/formatters"
import { ROLE_META, type UserRow, type UserRole } from "@/lib/types/user"
import { cn } from "@/lib/utils"

const cardShadow =
  "shadow-[0_1px_2px_rgba(0,0,0,0.35)] shadow-[inset_0_1px_rgba(255,255,255,0.035)]"

const headerCellClass =
  "px-3 py-3 text-[11px] font-medium tracking-wide text-[#6E6E78] uppercase"

// Role filter values: the roles themselves plus "all".
const ROLE_FILTERS = ["all", "admin", "recruiter", "seeker"] as const
type RoleFilter = (typeof ROLE_FILTERS)[number]

const ROLE_FILTER_LABELS: Record<RoleFilter, string> = {
  all: "All Roles",
  admin: "Admin",
  recruiter: "Recruiter",
  seeker: "Seeker",
}

export function UsersTable({ users }: { users: readonly UserRow[] }) {
  const router = useRouter()
  const [roles, setRoles] = useState<Record<string, UserRole>>(() =>
    Object.fromEntries(users.map((user) => [user.id, user.role]))
  )
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all")
  const [pendingId, setPendingId] = useState<string | null>(null)

  const visibleUsers = useMemo(
    () =>
      users
        .filter(
          (user) =>
            roleFilter === "all" || (roles[user.id] ?? user.role) === roleFilter
        )
        .filter((user) =>
          `${user.name} ${user.email}`
            .toLowerCase()
            .includes(search.trim().toLowerCase())
        ),
    [users, roles, roleFilter, search]
  )

  const handleRoleChange = async (user: UserRow, role: UserRole) => {
    const current = roles[user.id] ?? user.role
    if (role === current) return

    setPendingId(user.id)
    try {
      const result = await updateUserRole(user.id, role)

      if (result?.modifiedCount > 0) {
        setRoles((prev) => ({ ...prev, [user.id]: role }))
        toast.add({
          type: "success",
          title: "Role updated",
          description: `${user.name} is now a ${ROLE_META[
            role
          ].label.toLowerCase()}.`,
        })
        // Re-render the server stats (recruiter count etc.).
        router.refresh()
      } else {
        toast.add({
          type: "error",
          title: "Could not update role",
          description:
            result?.error ?? "The user was not found. Please try again.",
        })
      }
    } catch {
      toast.add({
        type: "error",
        title: "Could not update role",
        description: "The server could not be reached. Please try again.",
      })
    } finally {
      setPendingId(null)
    }
  }

  const handleExport = () => {
    const header = ["Name", "Email", "Role", "Joined", "Status"]
    const lines = visibleUsers.map((user) => [
      user.name,
      user.email,
      ROLE_META[roles[user.id] ?? user.role].label,
      formatDeadline(user.createdAt),
      user.banned ? "Suspended" : "Active",
    ])
    const csv = [header, ...lines]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "hireloop-users.csv"
    link.click()
    URL.revokeObjectURL(url)

    toast.add({
      type: "success",
      title: "Export ready",
      description: `Downloaded ${visibleUsers.length} user${
        visibleUsers.length === 1 ? "" : "s"
      } as CSV.`,
    })
  }

  return (
    <div>
      {/* Toolbar: search + role filter + export */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="relative flex h-10 min-w-56 flex-1 items-center sm:max-w-72">
          <Search
            aria-hidden
            className="absolute left-3 size-4 text-[#A0A0AB]"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email..."
            className="surface-field h-full w-full rounded-lg pr-3 pl-9 text-[13px] text-[#EDEDEF] placeholder:text-[#A0A0AB]"
          />
        </label>

        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value as RoleFilter)}
          className="surface-field h-10 rounded-lg px-3 text-[13px] text-[#EDEDEF]"
        >
          {ROLE_FILTERS.map((filter) => (
            <option key={filter} value={filter} className="bg-[#1A1A1F]">
              {ROLE_FILTER_LABELS[filter]}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleExport}
          className={cn(
            "flex h-10 items-center gap-2 rounded-lg bg-[#FAFAFA] px-4 text-[13px] font-medium text-[#0B0B0C] transition-colors hover:bg-white",
            cardShadow
          )}
        >
          <Download aria-hidden className="size-3.5" />
          Export List
        </button>
      </div>

      {/* High-density data table */}
      <section
        className={cn(
          "overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]",
          cardShadow
        )}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-4xl table-fixed text-left">
            <colgroup>
              <col className="w-[20%]" />
              <col className="w-[24%]" />
              <col className="w-[14%]" />
              <col className="w-[13%]" />
              <col className="w-[13%]" />
              <col />
            </colgroup>

            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th scope="col" className={headerCellClass}>
                  User name
                </th>
                <th scope="col" className={headerCellClass}>
                  Email address
                </th>
                <th scope="col" className={headerCellClass}>
                  Role
                </th>
                <th scope="col" className={headerCellClass}>
                  Join date
                </th>
                <th scope="col" className={headerCellClass}>
                  Status
                </th>
                <th scope="col" className={headerCellClass}>
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {visibleUsers.map((user) => {
                const role = roles[user.id] ?? user.role
                const suspended = Boolean(user.banned)
                const busy = pendingId === user.id

                return (
                  <tr
                    key={user.id}
                    className="border-b border-white/5 transition-colors last:border-b-0 hover:bg-white/[0.03]"
                  >
                    <td
                      className={cn("px-3 py-3.5", suspended && "opacity-60")}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden
                          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#222228] text-xs font-semibold text-[#EDEDEF]"
                        >
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="block truncate text-[13px] font-medium text-[#EDEDEF]">
                          {user.name}
                        </span>
                      </div>
                    </td>

                    <td
                      className={cn("px-3 py-3.5", suspended && "opacity-60")}
                    >
                      <span className="block truncate text-[13px] text-[#A0A0AB]">
                        {user.email}
                      </span>
                    </td>

                    <td className="px-3 py-3.5">
                      <RolePill role={role} />
                    </td>

                    <td
                      className={cn("px-3 py-3.5", suspended && "opacity-60")}
                    >
                      <span className="block truncate text-[13px] text-[#A0A0AB]">
                        {formatDeadline(user.createdAt)}
                      </span>
                    </td>

                    <td className="px-3 py-3.5">
                      <Pill
                        label={suspended ? "Suspended" : "Active"}
                        color={suspended ? "#EF4444" : "#22C55E"}
                      />
                    </td>

                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2">
                        <UserRoleSelect
                          value={role}
                          disabled={busy}
                          onChange={(next) => handleRoleChange(user, next)}
                        />
                        {busy ? (
                          <Loader2
                            aria-hidden
                            className="size-3.5 animate-spin text-white/50"
                          />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {visibleUsers.length === 0 ? (
            <p className="p-10 text-center text-sm text-white/50">
              No users match your filters.
            </p>
          ) : null}
        </div>
      </section>
    </div>
  )
}
