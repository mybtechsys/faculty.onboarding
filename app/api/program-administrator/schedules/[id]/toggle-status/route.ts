import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

// PATCH toggle schedule status
export const PATCH = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  try {
    const response = await backendApi.patch(
      req,
      `/api/v1/program-administrator/schedules/${params.id}/toggle-status`
    );
    
    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error("Error toggling schedule status:", error);
    return NextResponse.json(
      { error: error.message || "Failed to toggle schedule status" },
      { status: error.response?.status || 500 }
    );
  }
});