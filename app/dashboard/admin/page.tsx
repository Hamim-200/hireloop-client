import { requireRole } from "@/lib/dashboard"
import Link from "next/link"
import { Users } from "lucide-react"

const AdminDashboardPage = async () => {
  const session = await requireRole("admin")

  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.03] p-8">
      <p className="text-sm text-white/40">Admin</p>
      <h2 className="mt-1 font-heading text-2xl font-bold tracking-[-0.02em] text-white">
        Welcome back, {session.user.name}
      </h2>
      <p className="mt-2 max-w-md text-sm text-white/60">
        Review users, companies, job listings and payments from the menu on the
        left.
      </p>
      <Link
        href="/dashboard/admin/users"
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#5C53FE] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#6D64FF]"
      >
        <Users aria-hidden className="size-4" />
        Manage users
      </Link>
    </section>
  )
}

export default AdminDashboardPage
