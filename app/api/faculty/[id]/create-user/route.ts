import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const POST = withAPIHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const body = await req.json();
    const response = await backendApi.post(
      req,
      `/api/v1/faculty/${id}/create-user`,
      body
    );
    return NextResponse.json(response.data);
  }
);