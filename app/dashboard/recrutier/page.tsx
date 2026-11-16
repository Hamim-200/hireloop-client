import { requireRole } from "@/lib/dashboard"

const RecruiterDashboardPage = async () => {
  await requireRole("recruiter")

  return (
    <div>
      <h2>Recruiter dashboard</h2>
    </div>
  )
}

export default RecruiterDashboardPage
