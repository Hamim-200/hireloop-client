import { requireRole } from "@/lib/dashboard"

const RecruiterDashboardPage = async () => {
  const session = await requireRole("recruiter")

  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.03] p-8">
      <p className="text-sm text-white/40">Recruiter</p>
      <h2 className="mt-1 font-heading text-2xl font-bold tracking-[-0.02em] text-white">
        Welcome back, {session.user.name}
      </h2>
      <p className="mt-2 max-w-md text-sm text-white/60">
        Manage your company profile, post new jobs and track applications from
        the menu on the left.
      </p>
    </section>
  )
}

export default RecruiterDashboardPage
