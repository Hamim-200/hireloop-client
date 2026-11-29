import Link from "next/link"
import {
  Briefcase,
  Building2,
  FileText,
  PlusCircle,
  Settings,
} from "lucide-react"

import {
  PageContainer,
  PageHeader,
  QuickActionCard,
  StatCard,
} from "@/components/dashboard/page-shell"
import { getMyJobs } from "@/lib/actions/jobs"
import { getApplications } from "@/lib/api/applications"
import { requireRole } from "@/lib/dashboard"
import { FREE_JOB_LIMIT } from "@/lib/plans"

const RecruiterDashboardPage = async () => {
  const session = await requireRole("recruiter")

  const [jobs, applications] = await Promise.all([
    getMyJobs(),
    getApplications(),
  ])

  const firstName = session.user.name?.trim().split(/\s+/)[0] || "there"
  const activeJobs = jobs.filter((job) => job.status === "active").length
  const openSlots = session.user.premium
    ? null
    : Math.max(FREE_JOB_LIMIT - jobs.length, 0)

  return (
    <PageContainer width="wide">
      <PageHeader
        overline="Recruiter"
        title={`Welcome back, ${firstName}`}
        subtitle="Manage your listings, review candidates and keep your hiring pipeline moving."
        action={
          <Link
            href="/dashboard/recruiter/jobs/new"
            className="inline-flex items-center gap-2 rounded-lg bg-[#5C53FE] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#6D64FF]"
          >
            <PlusCircle aria-hidden className="size-4" />
            New job post
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Job posts"
          value={jobs.length}
          hint={`${activeJobs} active`}
          tone="text-[#A6A1FF]"
        />
        <StatCard
          label="Applications"
          value={applications.length}
          hint="Across your posts"
          tone="text-[#22C55E]"
        />
        <StatCard
          label="Plan"
          value={session.user.premium ? "Pro" : "Free"}
          hint={
            openSlots === null
              ? "Unlimited job posts"
              : `${openSlots} of ${FREE_JOB_LIMIT} posts left`
          }
          tone={session.user.premium ? "text-[#A6A1FF]" : "text-[#F59E0B]"}
        />
        <StatCard
          label="Company profile"
          value="Active"
          hint="Visible to job seekers"
          tone="text-[#22C55E]"
        />
      </div>

      <section className="mt-7">
        <h2 className="font-heading text-lg font-semibold tracking-[-0.02em] text-white">
          Quick actions
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <QuickActionCard
            href="/dashboard/recruiter/jobs/new"
            title="Post a job"
            description="Publish a new role and start collecting applicants."
            icon={PlusCircle}
          />
          <QuickActionCard
            href="/dashboard/recruiter/jobs"
            title="Manage jobs"
            description="Edit listings, check deadlines and track applicants."
            icon={Briefcase}
          />
          <QuickActionCard
            href="/dashboard/recruiter/applications"
            title="Applications"
            description="Review candidates and move them through the pipeline."
            icon={FileText}
          />
          <QuickActionCard
            href="/dashboard/recruiter/my-company"
            title="My company"
            description="Keep your company profile and branding up to date."
            icon={Building2}
          />
          <QuickActionCard
            href="/dashboard/recruiter/settings"
            title="Settings"
            description="Update your name, photo and account details."
            icon={Settings}
          />
        </div>
      </section>
    </PageContainer>
  )
}

export default RecruiterDashboardPage
