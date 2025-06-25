import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// PATCH toggle faculty status
export const PATCH = withAPIHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const response = await backendApi.patch(req, `/api/v1/faculty/${id}/toggle-status`);
    
    // Extract the faculty data from the ApiResponse wrapper
    if (response.data?.data) {
      return NextResponse.json(response.data.data, { status: 200 });
    }
    
    return NextResponse.json(response.data, { status: 200 });
  }
);
