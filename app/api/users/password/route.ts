import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { cookies } from "next/headers";

export const PUT = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { oldPassword, newPassword } = body;

  // Get the current user's ID from the JWT token
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access-token")?.value;

  if (!accessToken) {
    return NextResponse.json(
      { success: false, error: "Not authenticated" },
      { status: 401 }
    );
  }

  // First get the current user profile to get their ID
  const userResponse = await backendApi.get(req, "/api/v1/users/profile");
  const userId = userResponse.data.data.id;

  // Call backend with query params as the endpoint expects
  const response = await backendApi.put(
    req,
    `/api/v1/users/${userId}/password?oldPassword=${encodeURIComponent(oldPassword)}&newPassword=${encodeURIComponent(newPassword)}`,
    {}
  );

  return NextResponse.json(response.data);
});
