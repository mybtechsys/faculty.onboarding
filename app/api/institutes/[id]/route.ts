import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const GET = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;
  const { data } = await backendApi.get(req, `/api/v1/institutes/${id}`);
  return NextResponse.json(data, { status: 200 });
});

export const PUT = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;
  const body = await req.json();
  const { data } = await backendApi.put(req, `/api/v1/institutes/${id}`, body);
  return NextResponse.json(data, { status: 200 });
});

export const DELETE = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;
  await backendApi.delete(req, `/api/v1/institutes/${id}`);
  return NextResponse.json({ success: true }, { status: 200 });
});