import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// POST sync faculty units
export const POST = withAPIHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const response = await backendApi.post(req, `/api/v1/faculty/${id}/sync-units`);

    // Extract the faculty data from the ApiResponse wrapper
    if (response.data?.data) {
      return NextResponse.json(response.data.data, { status: 200 });
    }

    return NextResponse.json(response.data, { status: 200 });
  }
);