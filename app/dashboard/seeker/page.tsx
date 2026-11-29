import { Bookmark, Briefcase, FileText, Settings, Sparkles } from "lucide-react"

import {
  PageContainer,
  PageHeader,
  QuickActionCard,
  StatCard,
} from "@/components/dashboard/page-shell"
import { getApplicationsCount } from "@/lib/api/applications"
import { getJobs } from "@/lib/api/jobs"
import { requireRole } from "@/lib/dashboard"

const SeekerDashboardPage = async () => {
  const session = await requireRole("seeker")

  const [applicationCount, jobs] = await Promise.all([
    getApplicationsCount(
      `applicantId=${encodeURIComponent(session.user.id)}&archived=false`
    ),
    getJobs(),
  ])

  const firstName = session.user.name?.trim().split(/\s+/)[0] || "there"

  return (
    <PageContainer width="wide">
      <PageHeader
        overline="Job Seeker"
        title={`Welcome back, ${firstName}`}
        subtitle="Track your applications, discover new roles and keep your profile ready for recruiters."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Active applications"
          value={applicationCount}
          hint="In progress"
          tone="text-[#A6A1FF]"
        />
        <StatCard
          label="Open roles"
          value={jobs.length}
          hint="Across the network"
          tone="text-[#22C55E]"
        />
        <StatCard
          label="Plan"
          value={session.user.premium ? "Pro" : "Free"}
          hint={
            session.user.premium
              ? "Unlimited applications"
              : "2 applications included"
          }
          tone={session.user.premium ? "text-[#A6A1FF]" : "text-[#A0A0AB]"}
        />
        <StatCard
          label="Profile"
          value="Ready"
          hint="Visible to recruiters"
          tone="text-[#22C55E]"
        />
      </div>

      <section className="mt-7">
        <h2 className="font-heading text-lg font-semibold tracking-[-0.02em] text-white">
          Quick actions
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <QuickActionCard
            href="/browse-jobs"
            title="Browse jobs"
            description="Explore curated roles and apply in a few clicks."
            icon={Briefcase}
          />
          <QuickActionCard
            href="/dashboard/seeker/applications"
            title="My applications"
            description="Follow every application through the pipeline."
            icon={FileText}
          />
          <QuickActionCard
            href="/dashboard/seeker/saved-jobs"
            title="Saved jobs"
            description="Pick up where you left off with bookmarked roles."
            icon={Bookmark}
          />
          <QuickActionCard
            href="/dashboard/seeker/billing"
            title="Billing"
            description="Manage your plan and unlock unlimited applications."
            icon={Sparkles}
          />
          <QuickActionCard
            href="/dashboard/seeker/settings"
            title="Settings"
            description="Update your name, photo and account details."
            icon={Settings}
          />
        </div>
      </section>
    </PageContainer>
  )
}

export default SeekerDashboardPage
