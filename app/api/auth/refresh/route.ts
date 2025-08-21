import { NextRequest, NextResponse } from "next/server";
import backendClient from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/app/api/utils/with-api-handler";

export const POST = withAPIHandler(async (req: NextRequest) => {
  // Get refresh token from request body
  const body = await req.json();
  
  if (!body.refreshToken) {
    return NextResponse.json(
      {
        success: false,
        error: "Refresh token is required",
      },
      { status: 400 }
    );
  }
  
  // Call backend refresh endpoint
  const response = await backendClient.post("/api/v1/auth/refresh", {
    refreshToken: body.refreshToken
  });
  
  // Extract new tokens from response
  const { accessToken, refreshToken, expiresIn, refreshExpiresIn } = response.data?.data || response.data;
  
  // Create response with updated cookies
  const res = NextResponse.json({
    success: true,
    data: {
      accessToken,
      refreshToken,
      tokenType: "Bearer",
      expiresIn,
      refreshExpiresIn
    },
    message: "Token refreshed successfully"
  });
  
  // Set new access token cookie
  if (accessToken) {
    res.cookies.set("access-token", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: expiresIn || 900, // Use backend expiry or 15 minutes default
      path: "/"
    });
  }
  
  // Set new refresh token cookie (rotated)
  if (refreshToken) {
    res.cookies.set("refresh-token", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: refreshExpiresIn || 604800, // Use backend expiry or 7 days default
      path: "/"
    });
  }
  
  return res;
});
