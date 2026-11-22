// Recruiter settings - profile name editing plus account details.

import { AccountSettings } from "@/app/dashboard/_components/account-settings"
import { PageContainer, PageHeader } from "@/components/dashboard/page-shell"
import { requireRole } from "@/lib/dashboard"

export default async function RecruiterSettingsPage() {
  const session = await requireRole("recruiter")

  return (
    <PageContainer width="wide">
      <PageHeader
        title="Settings"
        subtitle="Manage your recruiter profile and review your account details."
      />
      <AccountSettings
        name={session.user.name}
        email={session.user.email}
        role={session.user.role}
        premium={session.user.premium}
        createdAt={new Date(session.user.createdAt).toISOString()}
      />
    </PageContainer>
  )
}
