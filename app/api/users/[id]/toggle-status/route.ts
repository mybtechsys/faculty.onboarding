import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

export const PATCH = withAPIHandler(
  async (req: NextRequest, { params }: { params: { id: string } }) => {
    const response = await backendApi.patch(
      req,
      `/api/v1/users/${params.id}/toggle-status`
    );
    return NextResponse.json(response.data, { status: 200 });
  }
);