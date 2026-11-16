import { requireRole } from "@/lib/dashboard"

const SeekerDashboardPage = async () => {
  await requireRole("seeker")

  return (
    <div>
      <h2>Seeker dashboard</h2>
    </div>
  )
}

export default SeekerDashboardPage
