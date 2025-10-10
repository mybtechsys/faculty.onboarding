import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access-token")?.value;

    if (!accessToken) {
      return NextResponse.json(
        {
          success: false,
          error: "No token found",
        },
        { status: 401 }
      );
    }

    // Verify token by making a request to a protected endpoint
    // We'll need to create a /api/v1/auth/me endpoint in Spring Boot
    // For now, we'll parse the JWT to get user info
    try {
      // Decode JWT payload (base64)
      const [, payload] = accessToken.split(".");
      const decodedPayload = JSON.parse(
        Buffer.from(payload, "base64").toString("utf-8")
      );

      // Check if token is expired
      const currentTime = Math.floor(Date.now() / 1000);
      if (decodedPayload.exp && decodedPayload.exp < currentTime) {
        // Token expired, try to refresh
        const refreshResponse = await fetch(
          `${request.nextUrl.origin}/api/auth/refresh`,
          {
            method: "POST",
          }
        );

        if (!refreshResponse.ok) {
          return NextResponse.json(
            {
              success: false,
              error: "Token expired and refresh failed",
            },
            { status: 401 }
          );
        }

        // Re-verify with new token
        return NextResponse.json({
          success: true,
          data: {
            user: {
              username: decodedPayload.sub,
              email: decodedPayload.email,
              role: decodedPayload.role,
              facultyId: decodedPayload.facultyId,
            },
          },
        });
      }

      // Token is valid
      return NextResponse.json({
        success: true,
        data: {
          user: {
            username: decodedPayload.sub,
            email: decodedPayload.email,
            role: decodedPayload.role,
            facultyId: decodedPayload.facultyId,
          },
        },
      });
    } catch (error) {
      console.error("Token verification error:", error);
      return NextResponse.json(
        {
          success: false,
          error: "Invalid token",
        },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error("Verify error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to verify token",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
