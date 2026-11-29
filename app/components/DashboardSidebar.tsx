"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import type { auth } from "@/lib/auth"
import { DashboardUserCard } from "@/app/components/DashboardUserCard"
import {
  Bookmark,
  Briefcase,
  Building2,
  FileText,
  LayoutDashboard,
  Users,
  Wallet,
  Settings,
  PlusCircle,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

type Role = "seeker" | "recruiter" | "admin"

type Session = typeof auth.$Infer.Session

type MenuItem = {
  id: string
  name: string
  url: string
  icon: LucideIcon
}

const menuItemsByRole: Record<Role, MenuItem[]> = {
  seeker: [
    {
      id: "dashboard",
      name: "Dashboard",
      url: "/dashboard/seeker",
      icon: LayoutDashboard,
    },
    {
      id: "jobs",
      name: "Jobs",
      url: "/browse-jobs",
      icon: Briefcase,
    },
    {
      id: "saved-jobs",
      name: "Saved Jobs",
      url: "/dashboard/seeker/saved-jobs",
      icon: Bookmark,
    },
    {
      id: "applications",
      name: "Applications",
      url: "/dashboard/seeker/applications",
      icon: FileText,
    },
    {
      id: "billing",
      name: "Billing",
      url: "/dashboard/seeker/billing",
      icon: Wallet,
    },
    {
      id: "settings",
      name: "Settings",
      url: "/dashboard/seeker/settings",
      icon: Settings,
    },
  ],

  recruiter: [
    {
      id: "dashboard",
      name: "Dashboard",
      url: "/dashboard/recrutier",
      icon: LayoutDashboard,
    },
    {
      id: "my-company",
      name: "My Company",
      url: "/dashboard/recruiter/my-company",
      icon: Building2,
    },
    {
      id: "manage-jobs",
      name: "Manage Jobs",
      url: "/dashboard/recruiter/jobs",
      icon: Briefcase,
    },
    {
      id: "add-job",
      name: "Add Job",
      url: "/dashboard/recruiter/jobs/new",
      icon: PlusCircle,
    },
    {
      id: "applications",
      name: "Applications",
      url: "/dashboard/recruiter/applications",
      icon: FileText,
    },
    {
      id: "settings",
      name: "Settings",
      url: "/dashboard/recruiter/settings",
      icon: Settings,
    },
  ],

  admin: [
    {
      id: "dashboard",
      name: "Dashboard",
      url: "/dashboard/admin",
      icon: LayoutDashboard,
    },
    {
      id: "users",
      name: "Users",
      url: "/dashboard/admin/users",
      icon: Users,
    },
    {
      id: "companies",
      name: "Companies",
      url: "/dashboard/admin/companies",
      icon: Building2,
    },
    {
      id: "jobs",
      name: "Jobs",
      url: "/dashboard/admin/jobs",
      icon: Briefcase,
    },
    {
      id: "payments",
      name: "Payments",
      url: "/dashboard/admin/payments",
      icon: Wallet,
    },
    {
      id: "settings",
      name: "Settings",
      url: "/dashboard/admin/settings",
      icon: Settings,
    },
  ],
}

export function DashboardSidebar({ session }: { session: Session | null }) {
  const role: Role = session?.user?.role ?? "seeker"
  const pathname = usePathname()

  return (
    <Sidebar className="border-r border-white/[0.07] bg-[#111113] text-white">
      <SidebarHeader className="gap-4 border-b border-white/[0.06] p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/" />}
              tooltip="HireLoop"
              className="h-12 rounded-xl px-3 transition-colors hover:bg-white/[0.05]"
            >
              <Image
                src="/logo.png"
                alt="HireLoop"
                width={840}
                height={270}
                className="h-7 w-auto object-contain"
              />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        {session?.user ? <DashboardUserCard user={session.user} /> : null}
      </SidebarHeader>

      <SidebarContent className="gap-2 px-3 py-5">
        <SidebarGroup className="p-0">
          <div className="mb-3 flex items-center justify-between px-3">
            <span className="text-[10px] font-bold tracking-[0.16em] text-white/30 uppercase">
              Workspace
            </span>

            <span className="size-1.5 rounded-full bg-[#5C53FE]/70 shadow-[0_0_8px_rgba(92,83,254,0.7)]" />
          </div>

          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              {menuItemsByRole[role].map((item) => {
                const isActive =
                  pathname === item.url || pathname.startsWith(`${item.url}/`)

                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      render={<Link href={item.url} />}
                      isActive={isActive}
                      className={cn(
                        "group relative h-10 rounded-xl px-3 text-[13px] font-medium transition-all duration-200",
                        "text-white/50 hover:bg-white/[0.045] hover:text-white/90",
                        "data-[active=true]:bg-[#5C53FE]/15 data-[active=true]:font-semibold data-[active=true]:text-[#C4C0FF]",
                        "data-[active=true]:shadow-[inset_0_0_0_1px_rgba(92,83,254,0.18)]"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "size-[17px] shrink-0 transition-colors duration-200",
                          isActive
                            ? "text-[#A6A1FF]"
                            : "text-white/45 group-hover:text-white/90"
                        )}
                      />

                      <span>{item.name}</span>

                      {isActive ? (
                        <span className="absolute right-2 size-1.5 rounded-full bg-[#8B83FF] shadow-[0_0_8px_rgba(139,131,255,0.8)]" />
                      ) : null}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
