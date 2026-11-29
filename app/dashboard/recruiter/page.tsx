import { redirect } from "next/navigation"

// The recruiter dashboard home is served from the intentionally misspelled
// `/dashboard/recrutier` URL (see AGENTS.md). Keep this correctly spelled
// alias working for anyone who types it, but send them to the real page so
// there is only one dashboard to maintain.
const RecruiterDashboardAliasPage = () => {
  redirect("/dashboard/recrutier")
}

export default RecruiterDashboardAliasPage
