import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const PATCH = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  const url = new URL(req.url);
  const status = url.searchParams.get("status");
  const body = await req.text();
  const response = await backendApi.patch(
    req,
    `/api/v1/forwarded-subjects/${params.id}/status?status=${status}`,
    body ? JSON.parse(body) : {}
  );
  return NextResponse.json(response.data);
});