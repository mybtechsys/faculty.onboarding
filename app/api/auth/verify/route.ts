import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5050";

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

    // Verify token by fetching full user data from backend
    try {
      // Decode JWT payload to get userId (base64)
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
      }

      // Fetch full user data from backend using userId
      const userId = decodedPayload.userId;
      if (!userId) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid token: missing userId",
          },
          { status: 401 }
        );
      }

      const userResponse = await fetch(`${BACKEND_URL}/api/v1/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!userResponse.ok) {
        return NextResponse.json(
          {
            success: false,
            error: "Failed to fetch user data",
          },
          { status: 401 }
        );
      }

      const userData = await userResponse.json();

      // Token is valid and we have full user data including instituteId
      return NextResponse.json({
        success: true,
        data: {
          user: userData.data,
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
