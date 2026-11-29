import { Briefcase, Building2, Settings, Users, Wallet } from "lucide-react"

import {
  PageContainer,
  PageHeader,
  QuickActionCard,
  StatCard,
} from "@/components/dashboard/page-shell"
import { getApplicationsCount } from "@/lib/api/applications"
import { getJobs } from "@/lib/api/jobs"
import { getUsers } from "@/lib/api/users-server"
import { requireRole } from "@/lib/dashboard"

const AdminDashboardPage = async () => {
  const session = await requireRole("admin")

  const [users, jobs, applicationCount] = await Promise.all([
    getUsers(),
    getJobs(),
    getApplicationsCount(),
  ])

  const recruiters = users.filter((user) => user.role === "recruiter").length
  const suspended = users.filter((user) => user.banned).length
  const firstName = session.user.name?.trim().split(/\s+/)[0] || "there"

  return (
    <PageContainer width="wide">
      <PageHeader
        overline="Admin"
        title={`Welcome back, ${firstName}`}
        subtitle="Review users, companies, job listings and payments across the platform."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total users"
          value={users.length}
          hint={`${recruiters} recruiters`}
          tone="text-[#A6A1FF]"
        />
        <StatCard
          label="Job listings"
          value={jobs.length}
          hint="Across all companies"
          tone="text-[#22C55E]"
        />
        <StatCard
          label="Applications"
          value={applicationCount}
          hint="Platform wide"
          tone="text-[#22C55E]"
        />
        <StatCard
          label="Suspended"
          value={suspended}
          hint="Accounts on hold"
          tone="text-[#F59E0B]"
        />
      </div>

      <section className="mt-7">
        <h2 className="font-heading text-lg font-semibold tracking-[-0.02em] text-white">
          Quick actions
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <QuickActionCard
            href="/dashboard/admin/users"
            title="Manage users"
            description="Review accounts, change roles and suspend access."
            icon={Users}
          />
          <QuickActionCard
            href="/dashboard/admin/companies"
            title="Companies"
            description="Browse every company hiring on the platform."
            icon={Building2}
          />
          <QuickActionCard
            href="/dashboard/admin/jobs"
            title="Job listings"
            description="Audit live roles and remove anything off-policy."
            icon={Briefcase}
          />
          <QuickActionCard
            href="/dashboard/admin/payments"
            title="Payments"
            description="Track upgrades and subscription revenue."
            icon={Wallet}
          />
          <QuickActionCard
            href="/dashboard/admin/settings"
            title="Settings"
            description="Update your name, photo and account details."
            icon={Settings}
          />
        </div>
      </section>
    </PageContainer>
  )
}

export default AdminDashboardPage
