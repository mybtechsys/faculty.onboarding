import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  const response = await backendApi.get(req, `/api/v1/forwarded-subjects/${params.id}`);
  return NextResponse.json(response.data);
});

// DELETE (cancel) forwarded subject
export const DELETE = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  const response = await backendApi.delete(req, `/api/v1/forwarded-subjects/${params.id}`);
  return NextResponse.json(response.data);
});