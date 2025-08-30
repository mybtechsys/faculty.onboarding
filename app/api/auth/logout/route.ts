import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5050";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access-token")?.value;

    // Call backend logout endpoint if token exists
    if (accessToken) {
      try {
        await fetch(`${BACKEND_URL}/api/v1/auth/logout`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
      } catch (error) {
        // Log error but continue with logout
        console.error("Backend logout error:", error);
      }
    }

    // Clear cookies
    cookieStore.delete("access-token");
    cookieStore.delete("refresh-token");
    cookieStore.delete("user-role");

    return NextResponse.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to logout",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
