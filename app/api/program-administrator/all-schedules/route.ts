import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  try {
    const url = new URL(req.url);
    const params = new URLSearchParams(url.searchParams);
    const backendUrl = `/api/v1/program-administrator/all-schedules?${params.toString()}`;

    // Forward request to backend to get all schedules created by the current user
    const response = await backendApi.get(req, backendUrl);

    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error("❌ Error fetching all schedules:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      url: `/api/v1/program-administrator/all-schedules?${new URLSearchParams(new URL(req.url).searchParams).toString()}`
    });

    return NextResponse.json(
      {
        error: "Internal server error",
        message: error.response?.data?.message || error.message || "Failed to fetch all schedules",
        details: error.response?.data
      },
      { status: error.response?.status || 500 }
    );
  }
});