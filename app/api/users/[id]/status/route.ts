import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

export const PUT = withAPIHandler(
  async (req: NextRequest, props: { params: Promise<{ id: string }> }) => {
    const params = await props.params;
    const body = await req.json();
    
    // Extract status from request body
    const { status } = body;
    
    const response = await backendApi.put(
      req,
      `/api/v1/users/${params.id}/status?status=${status}`
    );
    return NextResponse.json(response.data, { status: 200 });
  }
);