import { headers } from "next/headers"

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { auth } from "@/lib/auth"

import { DashboardSidebar } from "../components/DashboardSidebar"
import { DashboardUserCard } from "../components/DashboardUserCard"

const DashboardLayout = async ({ children }: { children: React.ReactNode }) => {
  const session = await auth.api.getSession({ headers: await headers() })

  return (
    <SidebarProvider>
      <DashboardSidebar session={session} />
      <main className="flex min-w-0 flex-1 flex-col">
        {/* Sticky top bar: sidebar toggle on the left, boxed user summary on
            the right so the signed-in account is always visible. */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/10 bg-[#09090B]/85 px-4 backdrop-blur-xl md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <SidebarTrigger />
            <span
              aria-hidden
              className="hidden h-4 w-px bg-white/10 sm:block"
            />
            <span className="hidden truncate text-sm text-white/45 sm:block">
              Dashboard
            </span>
          </div>

          {session?.user ? (
            <DashboardUserCard
              user={session.user}
              className="max-w-[240px] sm:max-w-[300px]"
            />
          ) : null}
        </header>

        <div className="min-w-0 flex-1 p-4 md:p-6">{children}</div>
      </main>
    </SidebarProvider>
  )
}

export default DashboardLayout
