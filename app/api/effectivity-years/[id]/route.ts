import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const response = await backendApi.get(req, `/api/v1/effectivity-years/${params.id}`);
  return NextResponse.json(response.data, { status: 200 });
});

export const PUT = withAPIHandler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const body = await req.json();
  const response = await backendApi.put(req, `/api/v1/effectivity-years/${params.id}`, body);
  return NextResponse.json(response.data, { status: 200 });
});

export const DELETE = withAPIHandler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const response = await backendApi.delete(req, `/api/v1/effectivity-years/${params.id}`);
  return NextResponse.json(response.data, { status: 200 });
});