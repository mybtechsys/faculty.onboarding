import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(
  async (
    req: NextRequest,
    context?: { params?: Promise<{ [key: string]: string }> }
  ) => {
    const params = await context?.params;
    const room = params?.room;

    if (!room) {
      return NextResponse.json(
        { error: "Room is required" },
        { status: 400 }
      );
    }

    const { data } = await backendApi.get(
      req,
      `/api/v1/schedules/room/${encodeURIComponent(room)}`
    );
    
    return NextResponse.json(data, { status: 200 });
  }
);