import { requireRole } from "@/lib/core/server"

// The recruiter dashboard home lives at the intentionally misspelled
// /dashboard/recrutier URL (see AGENTS.md); guard it like the rest of the
// recruiter area.
const RecruiterHomeLayout = async ({
  children,
}: {
  children: React.ReactNode
}) => {
  await requireRole("recruiter")
  return children
}

export default RecruiterHomeLayout
