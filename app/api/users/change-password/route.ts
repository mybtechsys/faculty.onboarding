import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";
import { cookies } from "next/headers";

export const PUT = withAPIHandler(async (request: NextRequest) => {
  try {
    const body = await request.json();
    
    // Get the current user's ID from the JWT token
    // We'll need to decode the JWT to get the user ID
    // For now, we'll use the username endpoint to get the user
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access-token")?.value;
    
    if (!accessToken) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    
    // First get the current user to get their ID
    const userResponse = await backendApi.get(request, "/api/v1/users/profile");
    const userId = userResponse.data.data.id;
    
    // Now change the password
    const response = await backendApi.put(
      request,
      `/api/v1/users/${userId}/password?oldPassword=${encodeURIComponent(body.oldPassword)}&newPassword=${encodeURIComponent(body.newPassword)}`,
      null
    );
    
    return NextResponse.json(response.data);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to change password" },
      { status: error.status || 500 }
    );
  }
});