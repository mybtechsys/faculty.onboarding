import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  try {
    const url = new URL(req.url);
    const params = new URLSearchParams(url.searchParams);

    // Forward request to backend to get all schedules created by the current user
    const response = await backendApi.get(
      req,
      `/api/v1/program-administrator/all-schedules?${params.toString()}`
    );

    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching all schedules:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch all schedules" },
      { status: error.response?.status || 500 }
    );
  }
});