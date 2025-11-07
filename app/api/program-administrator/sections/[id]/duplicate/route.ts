import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../../utils/backend-client";

export const POST = withAPIHandler(
  async (
    req: NextRequest,
    { params }: { params: { id: string } }
  ) => {
    const body = await req.json();
    const { data } = await backendApi.post(
      req,
      `/api/v1/sections/${params.id}/duplicate`,
      body
    );
    return NextResponse.json(data, { status: 200 });
  }
);
