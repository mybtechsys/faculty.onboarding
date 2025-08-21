import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

export const PUT = withAPIHandler(
  async (req: NextRequest, props: { params: Promise<{ id: string }> }) => {
    const params = await props.params;
    const response = await backendApi.put(
      req,
      `/api/v1/users/${params.id}/toggle-status`,
      {} // Empty body for PUT request
    );
    return NextResponse.json(response.data, { status: 200 });
  }
);