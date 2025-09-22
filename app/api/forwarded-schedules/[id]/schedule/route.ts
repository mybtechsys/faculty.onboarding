import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// POST /api/forwarded-schedules/{id}/schedule - Create schedule from forwarded
export const POST = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  const body = await req.json();
  const { data } = await backendApi.post(
    req,
    `/api/v1/forwarded-schedules/${params.id}/schedule`,
    body
  );
  return NextResponse.json(data, { status: 201 });
});