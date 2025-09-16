import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5050";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    console.log('Login request body:', body);
    console.log('Backend URL:', `${BACKEND_URL}/api/v1/auth/login`);

    // Forward request to Spring Boot backend
    const response = await fetch(`${BACKEND_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: body.email || body.username, // Support both email and username
        password: body.password,
      }),
    });

    const data = await response.json();
    console.log('Backend response status:', response.status);
    console.log('Backend response data:', data);

    if (!response.ok) {
      // Handle specific error cases
      if (response.status === 401) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid credentials",
            message: "The username/email or password you entered is incorrect.",
          },
          { status: 401 }
        );
      }

      if (response.status === 403) {
        return NextResponse.json(
          {
            success: false,
            error: "Account disabled",
            message: "Your account has been disabled. Please contact support.",
          },
          { status: 403 }
        );
      }

      // Return the backend error for other cases
      return NextResponse.json(
        {
          success: false,
          error: data.error || "Authentication failed",
          message: data.message || "Unable to authenticate. Please try again.",
        },
        { status: response.status }
      );
    }

    // Extract tokens from response
    const { accessToken, refreshToken, user, expiresIn = 900 } = data.data;

    // Set cookies for tokens
    const cookieStore = await cookies();

    // Set access token cookie (httpOnly for security)
    cookieStore.set("access-token", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Secure in production (HTTPS)
      sameSite: "lax",
      maxAge: expiresIn, // Use backend-provided expiry
      path: "/",
    });

    // Set refresh token cookie (httpOnly for security)
    cookieStore.set("refresh-token", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Secure in production (HTTPS)
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    // Set user role cookie for middleware routing
    cookieStore.set("user-role", user.role, {
      httpOnly: false, // Accessible by middleware
      secure: false, // Set to false for HTTP deployment
      sameSite: "lax",
      maxAge: expiresIn,
      path: "/",
    });

    // Return user data with token info (actual tokens are in httpOnly cookies)
    return NextResponse.json({
      success: true,
      data: {
        user,
        tokenType: "Bearer",
        accessToken, // Include for client-side token manager
        refreshToken, // Include for client-side token manager
        expiresIn,
      },
      message: data.message,
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to authenticate",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
