// Admin User Management  - dashboard/admin/users, from the Figma "Admin /
// Manage Users": page header, a four-cell stats bento, and the users table
// with per-row role changes.
//
// Data is read server-side from the shared Mongo client (`getUsers`) and the
// page is guarded to admins. Role changes persist through the Express
// `PATCH /users/:id/role` endpoint.

import { PageContainer, PageHeader } from "@/components/dashboard/page-shell"
import { getUsers } from "@/lib/api/users-server"
import { requireRole } from "@/lib/dashboard"
import type { UserRow } from "@/lib/types/user"
import { UsersTable } from "./_components/users-table"

const cardShadow =
  "shadow-[0_1px_2px_rgba(0,0,0,0.35)] shadow-[inset_0_1px_rgba(255,255,255,0.035)]"

/** New accounts in the last 24h (kept out of render so the purity lint stays happy). */
const countNewSignups = (rows: readonly UserRow[]) => {
  const dayAgo = Date.now() - 86_400_000
  return rows.filter((user) => new Date(user.createdAt).getTime() > dayAgo)
    .length
}

export default async function AdminUsersPage() {
  await requireRole("admin")

  const rows = await getUsers()

  const total = rows.length
  const active = rows.filter((user) => !user.banned).length
  const recruiters = rows.filter((user) => user.role === "recruiter").length
  const suspended = rows.filter((user) => user.banned).length

  const newSignups = countNewSignups(rows)

  const percent = (count: number) =>
    `${Math.round((count / Math.max(total, 1)) * 100)}% of total`

  const stats = [
    {
      label: "Total Active Users",
      value: String(active),
      note: `+${newSignups} in last 24h`,
      tone: "text-[#22C55E]",
    },
    {
      label: "Recruiter Growth",
      value: String(recruiters),
      note: percent(recruiters),
      tone: "text-[#22C55E]",
    },
    {
      label: "Suspended Accounts",
      value: String(suspended),
      note: percent(suspended),
      tone: "text-[#A0A0AB]",
    },
    {
      label: "New Signups (24h)",
      value: String(newSignups),
      note: "Steady activity",
      tone: "text-[#F59E0B]",
    },
  ]

  return (
    <PageContainer width="wide">
      <PageHeader
        title="User Management"
        subtitle="Review, filter, and manage platform access for all users."
      />

      {/* Stats bento */}
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        {stats.map(({ label, value, note, tone }) => (
          <div
            key={label}
            className={`surface-card px-5 py-4 lg:px-6 ${cardShadow}`}
          >
            <dt className="text-[13px] text-[#A0A0AB]">{label}</dt>
            <dd className="mt-2.5 text-[26px] leading-8 font-semibold text-[#EDEDEF]">
              {value}
            </dd>
            <dd className={`mt-1.5 text-[13px] ${tone}`}>{note}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6">
        <UsersTable users={rows} />
      </div>
    </PageContainer>
  )
}
