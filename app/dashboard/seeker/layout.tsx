import { requireRole } from "@/lib/core/server"

// Guards every /dashboard/seeker/* route with the session token (part 6).
const SeekerDashboardLayout = async ({
  children,
}: {
  children: React.ReactNode
}) => {
  await requireRole("seeker")
  return children
}

export default SeekerDashboardLayout
