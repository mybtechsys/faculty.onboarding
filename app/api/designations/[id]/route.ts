import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const response = await backendApi.get(req, `/api/v1/designations/${params.id}`);
  return NextResponse.json(response.data, { status: 200 });
});

export const PUT = withAPIHandler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const body = await req.json();
  const response = await backendApi.put(req, `/api/v1/designations/${params.id}`, body);
  return NextResponse.json(response.data, { status: 200 });
});

export const DELETE = withAPIHandler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const response = await backendApi.delete(req, `/api/v1/designations/${params.id}`);
  return NextResponse.json(response.data, { status: 200 });
});