import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Define protected routes
const protectedRoutes = [
  '/dashboard',
  '/faculty',
  '/programs',
  '/courses',
  '/subjects',
  '/institute',
  '/rooms',
  '/schedule',
  '/sections',
  '/curriculum',
];

// Define auth routes (accessible only when not authenticated)
const authRoutes = ['/register', '/forgot-password'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Log API requests for debugging
  if (pathname.startsWith('/api/')) {
    const method = request.method;
    const token = request.cookies.get('access-token')?.value;
    console.log(`\n🔵 [MIDDLEWARE] ${method} ${pathname}`);
    console.log(`   JWT: ${token ? 'Present' : 'Not Present'}`);
    
    // Check if it's a valid API route by checking common patterns
    const validApiPaths = [
      '/api/auth',
      '/api/users',
      '/api/faculty',
      '/api/programs',
      '/api/courses',
      '/api/subjects',
      '/api/institutes',
      '/api/rooms',
      '/api/schedule',
      '/api/sections',
      '/api/curriculum',
      '/api/options',
      '/api/dashboard',
      '/api/profile',
      '/api/schedules',
      '/api/reports',  // Added reports endpoint
    ];
    
    const isValidApiPath = validApiPaths.some(path => pathname.startsWith(path));
    
    // If it's an API path but not a valid one, return 404
    if (!isValidApiPath && pathname !== '/api') {
      return NextResponse.json(
        {
          success: false,
          error: 'API endpoint not found',
          message: `The requested API endpoint '${pathname}' does not exist.`,
          statusCode: 404,
        },
        { status: 404 }
      );
    }
  }
  
  // Check if the route is protected
  const isProtectedRoute = protectedRoutes.some(route => 
    pathname.startsWith(route)
  );
  
  // Check if the route is an auth route
  const isAuthRoute = authRoutes.some(route => 
    pathname.startsWith(route)
  );
  
  // Check if accessing root path
  const isRootPath = pathname === '/';

  // Get access token from cookies
  const accessToken = request.cookies.get('access-token');

  // Redirect to login if accessing protected route without token
  if (isProtectedRoute && !accessToken) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    url.searchParams.set('from', pathname);
    return NextResponse.redirect(url);
  }

  // Redirect to dashboard if accessing auth route or root with token
  if ((isAuthRoute || isRootPath) && accessToken) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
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
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};