/** The dashboard landing page for a role. */
export const dashboardHomeFor = (role?: string | null) => {
  switch (role) {
    case "recruiter":
      // The recruiter dashboard folder is intentionally misspelled.
      return "/dashboard/recrutier"
    case "admin":
      return "/dashboard/admin"
    default:
      return "/dashboard/seeker"
  }
}
