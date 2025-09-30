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
  User,
  UserCheck,
  Users,
  Search,
  BarChart3,
  GraduationCap,
  CreditCard,
  ChevronDown,
  DoorOpen,
  Key,
  Tag,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { useState } from "react";
import { useAuthStore } from "@/lib/store";
import { LogoutButton } from "@/features/auth/components";
import { Input } from "@/components/ui/input";
import { SearchCommand } from "@/components/search-command";
import { useProfile } from "@/app/dashboard/profile/hooks/use-profile";
import { ChangePasswordDialog } from "@/components/change-password-dialog";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { data: profile } = useProfile();
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [documentTitle, setDocumentTitle] = React.useState("");
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchType, setSearchType] = React.useState<
    "faculty" | "sections" | "rooms"
  >("faculty");

  // Watch for document title changes
  React.useEffect(() => {
    // Set initial title
    setDocumentTitle(document.title || "");

    const handleTitleChange = () => {
      setDocumentTitle(document.title || "");
    };

    const observer = new MutationObserver(handleTitleChange);
    const titleElement = document.querySelector("title");

    if (titleElement) {
      observer.observe(titleElement, {
        subtree: true,
        characterData: true,
        childList: true,
      });
    }

    return () => observer.disconnect();
  }, []);

  // Keyboard shortcut for search
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Generate breadcrumb items from pathname
  const generateBreadcrumbs = () => {
    const paths = pathname.split("/").filter(Boolean);
    const breadcrumbs: { label: string; href: string; isLast: boolean }[] = [];

    paths.forEach((path, index) => {
      const href = "/" + paths.slice(0, index + 1).join("/");
      let label =
        path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, " ");

      // Special handling for specific paths
      if (path === "effectivity-years") {
        label = "Academic years";
      }

      // Special handling for dynamic IDs (UUIDs, numeric IDs, etc.)
      // Matches: UUIDs, numeric IDs, alphanumeric IDs
      if (index > 0 && (/^[a-f0-9-]+$/i.test(path) || /^\d+$/.test(path))) {
        const parentPath = paths[index - 1];

        // For faculty pages with IDs
        if (parentPath === "faculty") {
          // Check if document title contains faculty name
          if (documentTitle) {
            const titleParts = documentTitle.split(" - ");
            if (titleParts.length > 1 && titleParts[0] !== "Faculty Portal") {
              label = titleParts[0]; // Use the faculty name from document title
            } else {
              label = "Faculty Details"; // Fallback label
            }
          } else {
            label = "Faculty Details"; // Fallback label
          }
        }
        // For rooms pages with IDs
        else if (parentPath === "rooms") {
          if (documentTitle && documentTitle.includes("Room")) {
            const titleParts = documentTitle.split(" - ");
            if (titleParts.length > 1) {
              label = titleParts[0]; // Use the room info from document title
            } else {
              label = "Room Details";
            }
          } else {
            label = "Room Details";
          }
        }
        // For sections pages with IDs
        else if (parentPath === "sections") {
          if (documentTitle && documentTitle.includes("Section")) {
            const titleParts = documentTitle.split(" - ");
            if (titleParts.length > 1) {
              label = titleParts[0]; // Use the section info from document title
            } else {
              label = "Section Details";
            }
          } else {
            label = "Section Details";
          }
        }
        // For other entities, use a generic "Details" label
        else {
          const entityName =
            parentPath.charAt(0).toUpperCase() +
            parentPath.slice(1).replace(/-/g, " ");
          label = `${entityName} Details`;
        }
      }

      breadcrumbs.push({ label, href, isLast: index === paths.length - 1 });
    });

    return breadcrumbs;
  };

  const mainNavigation = [
    { name: "Dashboard", href: "/dashboard/overview", icon: Home },
    { name: "Reports", href: "/dashboard/reports", icon: BarChart3 },
  ];

  const peopleManagement = [
    { name: "Faculty", href: "/dashboard/faculty", icon: UserCheck },
    { name: "Users", href: "/dashboard/users", icon: User },
  ];

  const academicStructure = [
    { name: "Subjects", href: "/dashboard/subjects", icon: FileText },
    { name: "Sections", href: "/dashboard/sections", icon: Users },
  ];

  const curriculumManagement = [
    { name: "Institutes", href: "/dashboard/institutes", icon: Building },
    { name: "Programs", href: "/dashboard/programs", icon: GraduationCap },
    { name: "Curriculum", href: "/dashboard/curriculum", icon: BookOpen },
  ];

  const schedulingResources = [
    { name: "Schedule", href: "/dashboard/schedule", icon: Clock },
    { name: "Rooms", href: "/dashboard/rooms", icon: MapPin },
  ];

  const systemSettings = [
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <SidebarProvider defaultOpen={true}>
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
            <SidebarGroupLabel>Academic Programs</SidebarGroupLabel>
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

          {/* System Settings */}
          <SidebarGroup>
            <SidebarGroupLabel>System</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {systemSettings.map((item) => (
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
            {/* <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                tooltip="Credits"
                isActive={pathname === "/dashboard/credits"}
              >
                <Link href="/dashboard/credits">
                  <CreditCard />
                  <span>Credits</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem> */}
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                  >
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarImage
                        src={profile?.avatarUrl || undefined}
                        alt={user?.username || "User"}
                      />
                      <AvatarFallback className="rounded-lg">
                        {profile?.firstName?.[0]?.toUpperCase() ||
                          user?.firstName?.[0]?.toUpperCase() ||
                          user?.username?.[0]?.toUpperCase() ||
                          "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">
                        {profile?.firstName && profile?.lastName
                          ? `${profile.firstName} ${profile.lastName}`
                          : user?.firstName && user?.lastName
                          ? `${user.firstName} ${user.lastName}`
                          : user?.username}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {user?.email}
                      </span>
                    </div>
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                  side="bottom"
                  align="end"
                  sideOffset={4}
                >
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {profile?.firstName && profile?.lastName
                          ? `${profile.firstName} ${profile.lastName}`
                          : user?.firstName && user?.lastName
                          ? `${user.firstName} ${user.lastName}`
                          : user?.username}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setChangePasswordOpen(true)}>
                    <Key className="mr-2 h-4 w-4" />
                    Change Password
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="p-0">
                    <LogoutButton
                      variant="ghost"
                      className="w-full justify-start h-auto px-2 py-1.5 text-destructive hover:text-white hover:bg-destructive"
                      showIcon={true}
                      showText={true}
                    />
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-40 bg-background">
          {/* First layer: User info, search, and settings */}
          <div className="flex h-16 items-center border-b px-4 gap-2 sm:gap-4">
            <SidebarTrigger className="-ml-1" />
            <div className="h-5 w-px bg-border" />

            {/* Search Trigger */}
            <div className="flex-1 max-w-md hidden sm:block">
              <div className="flex items-center gap-1">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-1 h-9 px-2 text-sm text-muted-foreground bg-background border border-input rounded-l-md hover:bg-accent hover:text-accent-foreground">
                      {searchType === "faculty" && (
                        <Users className="h-4 w-4" />
                      )}
                      {searchType === "sections" && (
                        <Layers className="h-4 w-4" />
                      )}
                      {searchType === "rooms" && (
                        <DoorOpen className="h-4 w-4" />
                      )}
                      <ChevronDown className="h-3 w-3" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuItem onClick={() => setSearchType("faculty")}>
                      <Users className="mr-2 h-4 w-4" />
                      Faculty
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSearchType("sections")}>
                      <Layers className="mr-2 h-4 w-4" />
                      Sections
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSearchType("rooms")}>
                      <DoorOpen className="mr-2 h-4 w-4" />
                      Rooms
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <button
                  onClick={() => setSearchOpen(true)}
                  className="flex items-center flex-1 h-9 px-3 py-2 text-sm text-muted-foreground bg-background border border-l-0 border-input rounded-r-md hover:bg-accent hover:text-accent-foreground"
                >
                  <Search className="mr-2 h-4 w-4" />
                  <span>
                    Search{" "}
                    {searchType === "faculty"
                      ? "faculty"
                      : searchType === "sections"
                      ? "sections"
                      : "rooms"}
                    ...
                  </span>
                  <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                    <span className="text-xs">⌘</span>K
                  </kbd>
                </button>
              </div>
            </div>

            {/* Mobile Search Button */}
            <div className="sm:hidden">
              <button
                onClick={() => setSearchOpen(true)}
                className="flex items-center justify-center w-9 h-9 rounded-md hover:bg-accent hover:text-accent-foreground"
              >
                <Search className="h-4 w-4" />
                <span className="sr-only">Search faculty</span>
              </button>
            </div>

            {/* User Info and Logout */}
            {user && (
              <div className="flex items-center gap-2 ml-auto">
                {/* Desktop User Info */}
                <div className="hidden lg:flex items-center gap-4 text-sm text-muted-foreground">
                  {profile?.position && (
                    <div className="flex items-center gap-1.5">
                      <UserCheck className="h-4 w-4" />
                      <span className="truncate max-w-[150px]">
                        {profile.position}
                      </span>
                    </div>
                  )}
                  {profile?.institute && (
                    <div className="flex items-center gap-1.5">
                      <Building className="h-4 w-4" />
                      <span className="truncate max-w-[150px]">
                        {profile.institute}
                      </span>
                    </div>
                  )}
                  {!profile?.position && !profile?.institute && (
                    <div className="flex items-center gap-1.5">
                      <User className="h-4 w-4" />
                      <span>{user.role || "Member"}</span>
                    </div>
                  )}
                </div>

                {/* Mobile User Info - Dropdown */}
                <div className="lg:hidden">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                        <UserCheck className="h-4 w-4" />
                        <span className="sr-only">User info</span>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-64">
                      {profile?.position && (
                        <div className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <UserCheck className="h-4 w-4" />
                            <span className="text-sm">{profile.position}</span>
                          </div>
                        </div>
                      )}
                      {profile?.institute && (
                        <div className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <Building className="h-4 w-4" />
                            <span className="text-sm">{profile.institute}</span>
                          </div>
                        </div>
                      )}
                      {!profile?.position && !profile?.institute && (
                        <div className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <span className="text-sm">
                              {user.role || "Member"}
                            </span>
                          </div>
                        </div>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="h-5 w-px bg-border hidden sm:block" />
                <LogoutButton
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-white hover:bg-destructive border-destructive"
                  showIcon={true}
                  showText={false}
                />
              </div>
            )}
          </div>

          {/* Second layer: Breadcrumb */}
          <div className="flex h-10 items-center border-b px-4 overflow-hidden">
            <Breadcrumb>
              <BreadcrumbList className="flex-nowrap">
                {generateBreadcrumbs().map((item, index) => (
                  <React.Fragment key={item.href}>
                    {index > 0 && (
                      <BreadcrumbSeparator className="hidden sm:block" />
                    )}
                    <BreadcrumbItem
                      className={index === 0 ? "hidden sm:block" : ""}
                    >
                      {item.isLast ? (
                        <BreadcrumbPage className="truncate max-w-[200px] sm:max-w-none">
                          {item.label}
                        </BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink
                          href={item.href}
                          className="truncate max-w-[120px] sm:max-w-none"
                        >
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

      {/* Search Command Dialog */}
      <SearchCommand
        open={searchOpen}
        onOpenChange={setSearchOpen}
        searchType={searchType}
      />

      {/* Change Password Dialog */}
      <ChangePasswordDialog
        open={changePasswordOpen}
        onOpenChange={setChangePasswordOpen}
      />
    </SidebarProvider>
  );
}
