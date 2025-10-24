import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Define protected routes
const protectedRoutes = [
  "/dashboard",
  "/faculty/dashboard", // Faculty dashboard is protected
  "/program-administrator", // Program Administrator dashboard
  "/finance", // Finance dashboard is protected
  "/dean", // Dean dashboard is protected
  "/programs",
  "/courses",
  "/subjects",
  "/institute",
  "/rooms",
  "/schedule",
  "/sections",
  "/curriculum",
];

// Define auth routes (accessible only when not authenticated)
const authRoutes = ["/register", "/forgot-password"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Log API requests for debugging
  if (pathname.startsWith("/api/")) {
    // Check if it's a valid API route by checking common patterns
    const validApiPaths = [
      "/api/auth",
      "/api/users",
      "/api/faculty",
      "/api/programs",
      "/api/courses",
      "/api/subjects",
      "/api/institutes",
      "/api/rooms",
      "/api/schedule",
      "/api/sections",
      "/api/curriculum",
      "/api/options",
      "/api/dashboard",
      "/api/profile",
      "/api/schedules",
      "/api/reports", // Added reports endpoint
      "/api/designations", // Added designations endpoint
      "/api/locations", // Added locations endpoint
      "/api/program-administrator", // Added program-administrator endpoint
      "/api/effectivity-years", // Added effectivity-years endpoint
      "/api/forwarded-schedules", // Added forwarded-schedules endpoint
      "/api/forwarded-subjects", // Added forwarded-subjects endpoint
      "/api/system-settings", // Added system-settings endpoint
      "/api/version", // Added version endpoint
      "/api/proxy-image", // Added proxy-image endpoint for external images
      "/api/finance", // Added finance endpoint
      "/api/dean", // Added dean endpoint
    ];

    const isValidApiPath = validApiPaths.some((path) =>
      pathname.startsWith(path)
    );

    // If it's an API path but not a valid one, return 404
    if (!isValidApiPath && pathname !== "/api") {
      return NextResponse.json(
        {
          success: false,
          error: "API endpoint not found",
          message: `The requested API endpoint '${pathname}' does not exist.`,
          statusCode: 404,
        },
        { status: 404 }
      );
    }
  }

  // Check if the route is protected
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  // Check if the route is an auth route
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  // Check if accessing root path
  const isRootPath = pathname === "/";

  // Get access token and user role from cookies
  const accessToken = request.cookies.get("access-token");
  const userRole = request.cookies.get("user-role")?.value;

  // Redirect to login if accessing protected route without token
  if (isProtectedRoute && !accessToken) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  // Handle role-based access control
  if (accessToken && userRole) {
    const url = request.nextUrl.clone();

    // Faculty users should not access admin dashboard
    if (
      userRole === "FACULTY" &&
      pathname.startsWith("/dashboard") &&
      !pathname.startsWith("/dashboard/faculty")
    ) {
      url.pathname = "/faculty/dashboard";
      return NextResponse.redirect(url);
    }

    // Program Admin users should not access regular dashboards
    if (userRole === "PROGRAM_ADMIN") {
      if (
        pathname.startsWith("/dashboard") &&
        !pathname.startsWith("/program-administrator")
      ) {
        url.pathname = "/program-administrator";
        return NextResponse.redirect(url);
      }
      if (pathname.startsWith("/faculty/dashboard")) {
        url.pathname = "/program-administrator";
        return NextResponse.redirect(url);
      }
    }

    // Non-faculty users should not access faculty dashboard
    if (userRole !== "FACULTY" && pathname.startsWith("/faculty/dashboard")) {
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }

    // Non-program-admin users should not access program admin dashboard
    if (
      userRole !== "PROGRAM_ADMIN" &&
      pathname.startsWith("/program-administrator")
    ) {
      if (userRole === "FACULTY") {
        url.pathname = "/faculty/dashboard";
      } else if (userRole === "FINANCE") {
        url.pathname = "/finance/dashboard";
      } else {
        url.pathname = "/dashboard";
      }
      return NextResponse.redirect(url);
    }

    // Finance users should not access admin/faculty/program-admin dashboards
    if (userRole === "FINANCE") {
      if (
        pathname.startsWith("/dashboard") &&
        !pathname.startsWith("/dashboard/profile")
      ) {
        url.pathname = "/finance/dashboard";
        return NextResponse.redirect(url);
      }
      if (pathname.startsWith("/faculty/dashboard")) {
        url.pathname = "/finance/dashboard";
        return NextResponse.redirect(url);
      }
      if (pathname.startsWith("/program-administrator")) {
        url.pathname = "/finance/dashboard";
        return NextResponse.redirect(url);
      }
    }

    // Non-finance users should not access finance dashboard
    if (userRole !== "FINANCE" && pathname.startsWith("/finance")) {
      if (userRole === "FACULTY") {
        url.pathname = "/faculty/dashboard";
      } else if (userRole === "PROGRAM_ADMIN") {
        url.pathname = "/program-administrator";
      } else if (userRole === "DEAN") {
        url.pathname = "/dean/dashboard";
      } else {
        url.pathname = "/dashboard";
      }
      return NextResponse.redirect(url);
    }

    // Dean users should not access admin/faculty/program-admin/finance dashboards
    if (userRole === "DEAN") {
      if (
        pathname.startsWith("/dashboard") &&
        !pathname.startsWith("/dashboard/profile")
      ) {
        url.pathname = "/dean/dashboard";
        return NextResponse.redirect(url);
      }
      if (pathname.startsWith("/faculty/dashboard")) {
        url.pathname = "/dean/dashboard";
        return NextResponse.redirect(url);
      }
      if (pathname.startsWith("/program-administrator")) {
        url.pathname = "/dean/dashboard";
        return NextResponse.redirect(url);
      }
      if (pathname.startsWith("/finance")) {
        url.pathname = "/dean/dashboard";
        return NextResponse.redirect(url);
      }
    }

    // Non-dean users should not access dean dashboard
    if (userRole !== "DEAN" && pathname.startsWith("/dean")) {
      if (userRole === "FACULTY") {
        url.pathname = "/faculty/dashboard";
      } else if (userRole === "PROGRAM_ADMIN") {
        url.pathname = "/program-administrator";
      } else if (userRole === "FINANCE") {
        url.pathname = "/finance/dashboard";
      } else {
        url.pathname = "/dashboard";
      }
      return NextResponse.redirect(url);
    }
  }

  // Redirect to appropriate dashboard if accessing auth route or root with token
  if ((isAuthRoute || isRootPath) && accessToken) {
    const url = request.nextUrl.clone();

    // Route based on user role
    if (userRole === "FACULTY") {
      url.pathname = "/faculty/dashboard";
    } else if (userRole === "PROGRAM_ADMIN") {
      url.pathname = "/program-administrator";
    } else if (userRole === "FINANCE") {
      url.pathname = "/finance/dashboard";
    } else if (userRole === "DEAN") {
      url.pathname = "/dean/dashboard";
    } else {
      url.pathname = "/dashboard";
    }

    return NextResponse.redirect(url);
  }

  // Continue with the request
  return NextResponse.next();
}

// Configure which routes to run middleware on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|public).*)",
  ],
};
