import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(
  async (
    req: NextRequest,
    context?: { params?: Promise<{ [key: string]: string }> }
  ) => {
    const params = await context?.params;
    const instructor = params?.instructor;

    if (!instructor) {
      return NextResponse.json(
        { error: "Instructor is required" },
        { status: 400 }
      );
    }

    const { data } = await backendApi.get(
      req,
      `/api/v1/schedules/instructor/${encodeURIComponent(instructor)}`
    );
    
    return NextResponse.json(data, { status: 200 });
  }
);