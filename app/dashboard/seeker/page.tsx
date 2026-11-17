import { requireRole } from "@/lib/dashboard"

const SeekerDashboardPage = async () => {
  const session = await requireRole("seeker")

  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.03] p-8">
      <p className="text-sm text-white/40">Job Seeker</p>
      <h2 className="mt-1 font-heading text-2xl font-bold tracking-[-0.02em] text-white">
        Welcome back, {session.user.name}
      </h2>
      <p className="mt-2 max-w-md text-sm text-white/60">
        Browse jobs, save the ones you like and track your applications from the
        menu on the left.
      </p>
    </section>
  )
}

export default SeekerDashboardPage
