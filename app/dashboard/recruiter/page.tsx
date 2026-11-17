import { requireRole } from "@/lib/dashboard"

// Reference-repo parity route (/dashboard/recruiter). The sidebar routes
// Dashboard to the misspelled /dashboard/recrutier (kept per AGENTS.md), so
// this page is only reached by typing the URL directly.
const RecruiterDashboardPage = async () => {
  await requireRole("recruiter")

  return (
    <div>
      <h2>Recruiter dashboard</h2>
    </div>
  )
}

export default RecruiterDashboardPage
