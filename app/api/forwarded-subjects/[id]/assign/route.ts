import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const POST = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  const body = await req.json();
  const response = await backendApi.post(req, `/api/v1/forwarded-subjects/${params.id}/assign`, body);
  return NextResponse.json(response.data);
});