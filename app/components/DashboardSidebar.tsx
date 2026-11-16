"use client"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import type { auth } from "@/lib/auth"
import { PlusCircle } from "lucide-react"
import {
    Bookmark,
    Briefcase,
    Building2,
    FileText,
    LayoutDashboard,
    Users,
    Wallet,
    Settings,
    type LucideIcon,
} from "lucide-react"
import Link from "next/link"

type Role = "seeker" | "recruiter" | "admin"

type Session = typeof auth.$Infer.Session

type MenuItem = {
    id: string
    name: string
    url: string
    icon: LucideIcon
}

// Sidebar nav from the `HL 2.0/Sidebar` Figma component (per-role variants).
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
            url: "/dashboard/seeker/jobs",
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
        // The dashboard folder is intentionally misspelled (`recrutier`) —
        // keep links consistent with it (see AGENTS.md).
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
        { id: "users", name: "Users", url: "/dashboard/admin/users", icon: Users },
        {
            id: "companies",
            name: "Companies",
            url: "/dashboard/admin/companies",
            icon: Building2,
        },
        { id: "jobs", name: "Jobs", url: "/dashboard/admin/jobs", icon: Briefcase },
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
    // Session is resolved server-side in `app/dashboard/layout.tsx` and passed
    // down, so the correct role menu is rendered on the server — no client
    // fetch needed and no flash of the wrong menu.
    const role: Role = session?.user?.role ?? "seeker"

    return (
        <Sidebar>
            <SidebarHeader />
            <SidebarContent>
                <SidebarGroup />
                <SidebarGroup />
                <SidebarGroup>
                    <SidebarMenu>
                        {menuItemsByRole[role].map((item) => (
                            <SidebarMenuItem key={item.id}>
                                <SidebarMenuButton render={<Link href={item.url} />}>
                                    <item.icon />
                                    <span>{item.name}</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter />
        </Sidebar>
    )
}
