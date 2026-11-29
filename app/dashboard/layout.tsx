import { headers } from "next/headers"

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { auth } from "@/lib/auth"

import { DashboardSidebar } from "../components/DashboardSidebar"

const DashboardLayout = async ({ children }: { children: React.ReactNode }) => {
  const session = await auth.api.getSession({ headers: await headers() })

  return (
    <SidebarProvider className="dark">
      <DashboardSidebar session={session} />
      <main className="flex min-w-0 flex-1 flex-col bg-[#09090B]">
        {/* Slim sticky bar. Account details live only in the sidebar card, so
            the top bar stays clean and never duplicates user info. */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-white/10 bg-[#09090B]/85 px-4 backdrop-blur-xl md:px-6">
          <SidebarTrigger className="text-white/60 hover:bg-white/10 hover:text-white" />
          <span aria-hidden className="h-4 w-px bg-white/10" />
          <span className="truncate text-sm font-medium text-white/45">
            Dashboard
          </span>
        </header>

        <div className="min-w-0 flex-1 p-4 md:p-6">{children}</div>
      </main>
    </SidebarProvider>
  )
}

export default DashboardLayout
