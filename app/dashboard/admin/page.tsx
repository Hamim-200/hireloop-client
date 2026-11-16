import { requireRole } from "@/lib/dashboard"

const AdminDashboardPage = async () => {
  await requireRole("admin")

  return (
    <div>
      <h2>Admin Dashboard</h2>
    </div>
  )
}

export default AdminDashboardPage
