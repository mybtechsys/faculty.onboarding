import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(
  async (req: NextRequest, { params }: { params: { key: string } }) => {
    const response = await backendApi.get(
      req,
      `/api/v1/system-settings/key/${params.key}`
    );
    return NextResponse.json(response.data);
  }
);

export const PUT = withAPIHandler(
  async (req: NextRequest, { params }: { params: { key: string } }) => {
    const body = await req.json();
    const response = await backendApi.put(
      req,
      `/api/v1/system-settings/key/${params.key}`,
      body
    );
    return NextResponse.json(response.data);
  }
);