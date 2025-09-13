import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const GET = withAPIHandler(
  async (req: NextRequest, { params }: { params: { id: string } }) => {
    const { data } = await backendApi.get(
      req,
      `/api/v1/program-administrator/sections/${params.id}`
    );
    return NextResponse.json(data, { status: 200 });
  }
);

export const PUT = withAPIHandler(
  async (req: NextRequest, { params }: { params: { id: string } }) => {
    const body = await req.json();
    const { data } = await backendApi.put(
      req,
      `/api/v1/program-administrator/sections/${params.id}`,
      body
    );
    return NextResponse.json(data, { status: 200 });
  }
);

export const DELETE = withAPIHandler(
  async (req: NextRequest, { params }: { params: { id: string } }) => {
    const { data } = await backendApi.delete(
      req,
      `/api/v1/program-administrator/sections/${params.id}`
    );
    return NextResponse.json(data, { status: 200 });
  }
);