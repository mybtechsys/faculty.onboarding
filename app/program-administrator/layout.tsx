"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth-store";
import api from "@/lib/api";
import {
  Building2,
  Users,
  Calendar,
  FileText,
  LayoutDashboard,
  LogOut,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { LogoutButton } from "@/features/auth/components";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

const sidebarItems = [
  {
    title: "Dashboard",
    href: "/program-administrator",
    icon: LayoutDashboard,
  },
  {
    title: "Sections",
    href: "/program-administrator/sections",
    icon: Users,
  },
  {
    title: "Schedules",
    href: "/program-administrator/schedules",
    icon: Calendar,
  },
];

interface FacultyInfo {
  id: string;
  name: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

export default function ProgramAdministratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, logout } = useAuthStore();
  const [facultyInfo, setFacultyInfo] = useState<FacultyInfo | null>(null);
  const [loadingFaculty, setLoadingFaculty] = useState(false);

  // Fetch faculty information
  useEffect(() => {
    const fetchFacultyInfo = async () => {
      if (user && user.role === "PROGRAM_ADMIN") {
        setLoadingFaculty(true);
        try {
          let facultyData = null;

          // Try to fetch by facultyId first (most reliable)
          if (user.facultyId) {
            try {
              console.log("Fetching faculty by ID:", user.facultyId);
              const response = await api.get(`/faculty/${user.facultyId}`);
              console.log("Faculty API response:", response);

              // Handle different response structures
              if (response.data?.data) {
                facultyData = response.data.data;
              } else if (response.data?.success && response.data?.data) {
                facultyData = response.data.data;
              } else if (response.data && !response.data.success) {
                // Direct data response
                facultyData = response.data;
              }
            } catch (error) {
              console.error("Error fetching faculty by ID:", error);

              // If direct fetch fails, try getting all faculty and filtering
              try {
                const allFacultyResponse = await api.get("/faculty?size=1000");
                const allFaculty =
                  allFacultyResponse.data?.data?.content ||
                  allFacultyResponse.data?.content ||
                  [];
                facultyData = allFaculty.find(
                  (f: any) => f.id === user.facultyId
                );
                console.log("Found faculty in list:", facultyData);
              } catch (listError) {
                console.error("Error fetching faculty list:", listError);
              }
            }
          }

          // If no facultyId or fetch failed, try by email
          if (!facultyData && (user.email || user.username)) {
            const searchQuery = user.email || user.username;
            try {
              const response = await api.get(
                `/faculty/search?query=${searchQuery}`
              );
              const searchResults = response.data?.data || response.data || [];
              if (Array.isArray(searchResults) && searchResults.length > 0) {
                facultyData = searchResults[0];
              }
            } catch (searchError) {
              console.error("Error searching faculty:", searchError);
            }
          }

          setFacultyInfo(facultyData);
        } catch (error) {
          console.error("Failed to fetch faculty info:", error);
        } finally {
          setLoadingFaculty(false);
        }
      }
    };

    fetchFacultyInfo();
  }, [user]);

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/login");
      } else if (user.role !== "PROGRAM_ADMIN") {
        router.push("/dashboard");
      }
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center space-y-2">
          <Building2 className="h-8 w-8 animate-pulse mx-auto" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "PROGRAM_ADMIN") {
    return null;
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link href="/program-administrator">
                  <div className="flex items-center gap-3">
                    <Logo size="sm" showText={false} />
                    <div className="flex flex-col gap-0.5 leading-none">
                      <span className="font-semibold">Program Admin</span>
                      <span className="text-xs text-muted-foreground">
                        Dashboard
                      </span>
                    </div>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {sidebarItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href}
                    >
                      <Link href={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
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
              <LogoutButton variant="outline" className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">
              Program Administrator Dashboard
            </h1>
          </div>
          {/* Faculty info with dropdown */}
          {loadingFaculty ? (
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse flex-shrink-0"></div>
              <div className="animate-pulse">
                <div className="h-4 w-24 bg-gray-200 rounded mb-1"></div>
                <div className="h-3 w-32 bg-gray-200 rounded"></div>
              </div>
            </div>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 text-sm hover:bg-accent rounded-lg px-2 py-1.5 transition-colors">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-medium">
                      {facultyInfo?.name
                        ? facultyInfo.name
                            .split(" ")
                            .map((n) => n.charAt(0))
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()
                        : user?.firstName && user?.lastName
                        ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
                        : "PA"}
                    </span>
                  </div>
                  {facultyInfo ? (
                    <div className="text-left">
                      <div className="font-medium text-sm">{facultyInfo.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {facultyInfo.email}
                      </div>
                    </div>
                  ) : user ? (
                    <div className="text-left">
                      <div className="font-medium text-sm">
                        {user.firstName} {user.lastName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {user.email}
                      </div>
                    </div>
                  ) : null}
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem
                  onClick={async () => {
                    await logout();
                    router.push("/");
                  }}
                  className="text-red-600 cursor-pointer"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
