import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(
  async (req: NextRequest, context?: { params?: Promise<{ id: string }> }) => {
    const params = context?.params ? await context.params : undefined;
    if (!params?.id) {
      return NextResponse.json(
        { success: false, message: "Room ID is required" },
        { status: 400 }
      );
    }

    try {
      const response = await backendApi.get(
        req,
        `/api/v1/program-administrator/rooms/${params.id}`
      );

      return NextResponse.json(response.data, { status: 200 });
    } catch (error: any) {
      console.error("Error fetching room:", error);
      return NextResponse.json(
        { error: error.message || "Failed to fetch room" },
        { status: error.response?.status || 500 }
      );
    }
  }
);