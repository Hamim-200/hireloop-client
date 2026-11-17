import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { DashboardSidebar } from "../components/DashboardSidebar"
import { Toaster } from "@/components/ui/toast"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"

const DashboardLayout = async ({ children }: { children: React.ReactNode }) => {
  const session = await auth.api.getSession({ headers: await headers() })

  return (
    <SidebarProvider>
      <DashboardSidebar session={session} />
      <main className="min-w-0 flex-1 p-4 md:p-6">
        <SidebarTrigger className="mb-4" />
        {children}
      </main>
      <Toaster />
    </SidebarProvider>
  )
}

export default DashboardLayout
