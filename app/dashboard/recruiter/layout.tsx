import { requireRole } from "@/lib/core/server"

// Guards every /dashboard/recruiter/* route with the session token (part 6).
const RecruiterDashboardLayout = async ({
  children,
}: {
  children: React.ReactNode
}) => {
  await requireRole("recruiter")
  return children
}

export default RecruiterDashboardLayout
