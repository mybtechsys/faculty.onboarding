import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5050";

// Helper function to forward requests to backend
async function forwardRequest(
  request: NextRequest,
  method: string,
  pathSegments: string[]
) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access-token")?.value;

    // Build the backend URL
    const backendPath = `/api/v1/${pathSegments.join("/")}`;
    const url = new URL(backendPath, BACKEND_URL);

    // Copy query parameters
    request.nextUrl.searchParams.forEach((value, key) => {
      url.searchParams.append(key, value);
    });

    // Prepare headers
    const headers = new Headers();
    headers.set("Content-Type", "application/json");

    // Add authorization header if token exists
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    // Prepare request options
    const options: RequestInit = {
      method,
      headers,
    };

    // Add body for non-GET requests
    if (method !== "GET" && method !== "HEAD") {
      try {
        const body = await request.json();
        options.body = JSON.stringify(body);
      } catch {
        // No body or not JSON
      }
    }

    // Forward request to backend
    const response = await fetch(url.toString(), options);
    const data = await response.json();

    // Handle 401 responses (unauthorized)
    if (response.status === 401) {
      // Try to refresh token
      const refreshResponse = await fetch(
        `${request.nextUrl.origin}/api/auth/refresh`,
        {
          method: "POST",
        }
      );

      if (refreshResponse.ok) {
        // Retry the original request with new token
        const updatedCookieStore = await cookies();
        const newAccessToken = updatedCookieStore.get("access-token")?.value;
        if (newAccessToken) {
          headers.set("Authorization", `Bearer ${newAccessToken}`);
          const retryResponse = await fetch(url.toString(), options);
          const retryData = await retryResponse.json();
          return NextResponse.json(retryData, { status: retryResponse.status });
        }
      }
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("API proxy error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to proxy request",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  props: { params: Promise<{ path: string[] }> }
) {
  const params = await props.params;
  return forwardRequest(request, "GET", params.path);
}

export async function POST(
  request: NextRequest,
  props: { params: Promise<{ path: string[] }> }
) {
  const params = await props.params;
  return forwardRequest(request, "POST", params.path);
}

export async function PUT(
  request: NextRequest,
  props: { params: Promise<{ path: string[] }> }
) {
  const params = await props.params;
  return forwardRequest(request, "PUT", params.path);
}

export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ path: string[] }> }
) {
  const params = await props.params;
  return forwardRequest(request, "DELETE", params.path);
}

export async function PATCH(
  request: NextRequest,
  props: { params: Promise<{ path: string[] }> }
) {
  const params = await props.params;
  return forwardRequest(request, "PATCH", params.path);
}
