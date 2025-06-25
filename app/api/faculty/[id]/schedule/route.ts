import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(
  async (
    req: NextRequest,
    context?: { params?: Promise<{ [key: string]: string }> }
  ) => {
    const params = await context?.params;
    const id = params?.id;

    if (!id) {
      return NextResponse.json(
        { error: "Faculty ID is required" },
        { status: 400 }
      );
    }

    const searchParams = req.nextUrl.searchParams;
    const semester = searchParams.get("semester");

    // Build query parameters
    const queryString = semester
      ? `?semester=${encodeURIComponent(semester)}`
      : "";

    const response = await backendApi.get(
      req,
      `/api/v1/faculty/${id}/schedule${queryString}`
    );
    
    // Extract the schedule data from the ApiResponse wrapper
    if (response.data?.data) {
      return NextResponse.json(response.data.data, { status: 200 });
    }
    
    return NextResponse.json(response.data, { status: 200 });
  }
);
