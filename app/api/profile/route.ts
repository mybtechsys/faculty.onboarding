import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../utils/backend-client";

export const GET = withAPIHandler(async (request: NextRequest) => {
  try {
    const response = await backendApi.get(request, "/api/v1/users/profile");
    return NextResponse.json(response.data);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch profile" },
      { status: error.status || 500 }
    );
  }
});

export const PUT = withAPIHandler(async (request: NextRequest) => {
  try {
    const body = await request.json();
    const response = await backendApi.put(request, "/api/v1/users/profile", body);
    return NextResponse.json(response.data);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update profile" },
      { status: error.status || 500 }
    );
  }
});
