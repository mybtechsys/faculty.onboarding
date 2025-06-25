"use client";

import {
  BookOpen,
  Building,
  Clock,
  FileText,
  Home,
  Layers,
  LogOut,
  MapPin,
  Settings,
  User,
  UserCheck,
  Users,
  Search,
  BarChart3,
  GraduationCap,
  CreditCard,
} from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { useAuthStore } from "@/lib/store";
import { LogoutButton } from "@/features/auth/components";
import { Input } from "@/components/ui/input";
import { useProfile } from "@/app/dashboard/profile/hooks/use-profile";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { data: profile } = useProfile();

  // Generate breadcrumb items from pathname
  const generateBreadcrumbs = () => {
    const paths = pathname.split("/").filter(Boolean);
    const breadcrumbs: { label: string; href: string; isLast: boolean }[] = [];

    paths.forEach((path, index) => {
      const href = "/" + paths.slice(0, index + 1).join("/");
      const label =
        path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, " ");
      breadcrumbs.push({ label, href, isLast: index === paths.length - 1 });
    });

    return breadcrumbs;
  };

  const mainNavigation = [
    { name: "Dashboard", href: "/dashboard", icon: Home },
    { name: "Reports", href: "/dashboard/reports", icon: BarChart3 },
  ];

  const peopleManagement = [
    { name: "Faculty", href: "/dashboard/faculty", icon: UserCheck },
    { name: "Users", href: "/dashboard/users", icon: User },
    { name: "Credits", href: "/dashboard/credits", icon: CreditCard },
  ];

  const academicStructure = [
    { name: "Institutes", href: "/dashboard/institutes", icon: Building },
    { name: "Programs", href: "/dashboard/programs", icon: GraduationCap },
    { name: "Courses", href: "/dashboard/courses", icon: Layers },
    { name: "Subjects", href: "/dashboard/subjects", icon: FileText },
    { name: "Sections", href: "/dashboard/sections", icon: Users },
    { name: "Class Search", href: "/dashboard/class-search", icon: Search },
  ];

  const curriculumManagement = [
    { name: "Curriculum", href: "/dashboard/curriculum", icon: BookOpen },
  ];

  const schedulingResources = [
    { name: "Schedule", href: "/dashboard/schedule", icon: Clock },
    { name: "Rooms", href: "/dashboard/rooms", icon: MapPin },
  ];

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link href="/dashboard">
                  <Logo size="sm" showText={false} />
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">
                      Faculty Portal
                    </span>
                    <span className="truncate text-xs">Management System</span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Main</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {mainNavigation.map((item) => (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href}
                      tooltip={item.name}
                    >
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>People Management</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {peopleManagement.map((item) => (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href}
                      tooltip={item.name}
                    >
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Academic Structure</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {academicStructure.map((item) => (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href}
                      tooltip={item.name}
                    >
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Curriculum Management</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {curriculumManagement.map((item) => (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href}
                      tooltip={item.name}
                    >
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Scheduling & Resources</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {schedulingResources.map((item) => (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href}
                      tooltip={item.name}
                    >
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                tooltip="Profile"
                isActive={pathname === "/dashboard/profile"}
              >
                <Link href="/dashboard/profile">
                  <User />
                  <span>Profile</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Settings">
                <Link href="/dashboard/settings">
                  <Settings />
                  <span>Settings</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <LogoutButton
                variant="ghost"
                className="w-full justify-start"
                showIcon={true}
                showText={true}
              />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 bg-background">
          {/* First layer: User info, search, and settings */}
          <div className="flex h-16 items-center border-b px-4 gap-4">
            <SidebarTrigger className="-ml-1" />
            <div className="h-5 w-px bg-border" />

            {/* Search Input */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search..."
                  className="pl-8 h-9"
                />
              </div>
            </div>

            {/* User Info */}
            {user && (
              <div className="flex items-center gap-3 min-w-0 ml-auto">
                <div className="flex aspect-square size-8 items-center justify-center rounded-full bg-primary text-primary-foreground flex-shrink-0">
                  {profile?.firstName?.[0]?.toUpperCase() ||
                    user.firstName?.[0]?.toUpperCase() ||
                    user.username?.[0]?.toUpperCase() ||
                    "U"}
                </div>
                <div className="grid text-left text-sm leading-tight min-w-0">
                  <span className="truncate font-semibold">
                    {profile?.firstName && profile?.lastName
                      ? `${profile.firstName} ${profile.lastName}`
                      : user.firstName && user.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : user.username}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {profile?.position && profile?.institute
                      ? `${profile.position} • ${profile.institute}`
                      : profile?.position ||
                        profile?.institute ||
                        user.role ||
                        "Member"}
                  </span>
                </div>
              </div>
            )}

            {/* Settings Icon */}
            <Link
              href="/dashboard/settings"
              className="flex size-9 items-center justify-center rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground"
            >
              <Settings className="h-4 w-4" />
              <span className="sr-only">Settings</span>
            </Link>
          </div>

          {/* Second layer: Breadcrumb */}
          <div className="flex h-10 items-center border-b px-4">
            <Breadcrumb>
              <BreadcrumbList>
                {generateBreadcrumbs().map((item, index) => (
                  <React.Fragment key={item.href}>
                    {index > 0 && <BreadcrumbSeparator />}
                    <BreadcrumbItem>
                      {item.isLast ? (
                        <BreadcrumbPage>{item.label}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink href={item.href}>
                          {item.label}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                  </React.Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
