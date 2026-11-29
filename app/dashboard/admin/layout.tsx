import { requireRole } from "@/lib/core/server"

// Guards every /dashboard/admin/* route with the session token (part 6).
const AdminDashboardLayout = async ({
  children,
}: {
  children: React.ReactNode
}) => {
  await requireRole("admin")
  return children
}

export default AdminDashboardLayout
