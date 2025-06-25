import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(
  async (
    req: NextRequest,
    context?: { params?: Promise<{ [key: string]: string }> }
  ) => {
    const params = await context?.params;
    const entityType = params?.entityType;
    const entityId = params?.entityId;

    if (!entityType || !entityId) {
      return NextResponse.json(
        { error: "Entity type and ID are required" },
        { status: 400 }
      );
    }

    const searchParams = req.nextUrl.searchParams;
    const semester = searchParams.get("semester");

    // Build query parameters
    const queryString = semester
      ? `?semester=${encodeURIComponent(semester)}`
      : "";

    const { data } = await backendApi.get(
      req,
      `/api/v1/schedules/view/${entityType}/${entityId}${queryString}`
    );
    return NextResponse.json(data, { status: 200 });
  }
);
