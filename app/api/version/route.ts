import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5050";

export async function GET(req: NextRequest) {
  try {
    // Get access token from cookies for authenticated requests
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access-token")?.value;

    console.log("Fetching version from:", `${BACKEND_URL}/api/v1/version`);

    const response = await fetch(`${BACKEND_URL}/api/v1/version`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Version fetch failed:", data);
      return NextResponse.json(
        { error: data.error || "Failed to fetch version" },
        { status: response.status }
      );
    }

    console.log("Version fetched successfully:", data);
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error fetching version:", error);
    return NextResponse.json(
      { error: "Failed to fetch version" },
      { status: 500 }
    );
  }
}