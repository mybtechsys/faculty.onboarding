import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const PUT = withAPIHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const body = await req.json();
    const response = await backendApi.put(
      req,
      `/api/v1/users/${id}/change-password`,
      body
    );
    return NextResponse.json(response.data);
  }
);