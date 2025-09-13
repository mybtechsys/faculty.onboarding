import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

// GET schedules created by current Program Admin
export const GET = withAPIHandler(async (req: NextRequest) => {
  try {
    const url = new URL(req.url);
    const params = new URLSearchParams(url.searchParams);

    // Log the parameters being sent
    console.log("Program Admin Schedules API - Query Params:", {
      raw: params.toString(),
      curriculumId: params.get('curriculumId'),
      academicYear: params.get('academicYear'),
      semester: params.get('semester'),
      allParams: Object.fromEntries(params)
    });

    // Forward request to backend program-administrator endpoint
    const response = await backendApi.get(
      req,
      `/api/v1/program-administrator/schedules?${params.toString()}`
    );

    console.log("Backend response - total schedules:", response.data?.data?.totalElements || 0);

    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching schedules:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch schedules" },
      { status: error.response?.status || 500 }
    );
  }
});

// POST new schedule - created by Program Admin
export const POST = withAPIHandler(async (req: NextRequest) => {
  try {
    const body = await req.json();
    
    const response = await backendApi.post(
      req,
      "/api/v1/program-administrator/schedules",
      body
    );
    
    return NextResponse.json(response.data, { status: 201 });
  } catch (error: any) {
    console.error("Error creating schedule:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create schedule" },
      { status: error.response?.status || 500 }
    );
  }
});