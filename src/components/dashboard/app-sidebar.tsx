'use client'

import * as React from "react"
import { 
  LayoutDashboard, 
  PieChart, 
  Settings, 
  Home, 
  TrendingUp,
  ArrowLeftRight,
  FileText,
  Banknote,
  Users, // Mengganti Building2 dengan Users
  LucideIcon
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { UserRole } from "@/contexts/auth-context"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
} from "@/components/ui/sidebar"

type NavItem = {
  href: string;
  label: string;
  tooltip: string;
  icon: LucideIcon;
  roles: UserRole[];
}

const mainNavItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    tooltip: "Dashboard",
    icon: LayoutDashboard,
    roles: ["Admin", "Akuntan", "Buyer"],
  },
  {
    href: "/dashboard/perbandingan",
    label: "Perbandingan",
    tooltip: "Buat & Edit Perbandingan Harga",
    icon: ArrowLeftRight,
    roles: ["Admin", "Buyer"],
  },
  {
    href: "/dashboard/pengajuan",
    label: "Pengajuan",
    tooltip: "Lihat & Kelola Pengajuan",
    icon: FileText,
    roles: ["Admin", "Akuntan", "Buyer"],
  },
    {
    href: "/dashboard/pencairan",
    label: "Pencairan",
    tooltip: "Lacak Status Pencairan",
    icon: Banknote,
    roles: ["Admin", "Akuntan"],
  },
  {
    href: "/dashboard/analisis",
    label: "Analisis",
    tooltip: "Analisis Data Keuangan",
    icon: PieChart,
    roles: ["Admin", "Akuntan"],
  },
  {
    href: "/dashboard/user-management", // Mengubah href
    label: "Manajemen Akun", // Mengubah label
    tooltip: "Kelola Pengguna & Peran", // Mengubah tooltip
    icon: Users, // Mengubah ikon
    roles: ["Admin"],
  },
];

const settingsNavItem: NavItem = {
    href: "/dashboard/settings",
    label: "Pengaturan",
    tooltip: "Pengaturan Akun & Aplikasi",
    icon: Settings,
    roles: ["Admin", "Akuntan", "Buyer"], // Semua peran bisa mengakses pengaturan
};

export function AppSidebar({ role }: { role: UserRole }) {
  const pathname = usePathname();

  const visibleNavItems = mainNavItems.filter(item => item.roles.includes(role));
  const canViewSettings = settingsNavItem.roles.includes(role);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <TrendingUp className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Cuan Dashboard</span>
                  <span className="truncate text-xs text-muted-foreground">{role}</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu Utama</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleNavItems.map(item => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton asChild tooltip={item.tooltip} isActive={pathname === item.href}>
                    <Link href={item.href}>
                      <item.icon className="size-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Halaman Utama">
                  <Link href="/">
                    <Home className="size-4" />
                    <span>Halaman Utama</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {canViewSettings && (
                 <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip={settingsNavItem.tooltip} isActive={pathname === settingsNavItem.href}>
                        <Link href={settingsNavItem.href}>
                            <settingsNavItem.icon className="size-4" />
                            <span>{settingsNavItem.label}</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
