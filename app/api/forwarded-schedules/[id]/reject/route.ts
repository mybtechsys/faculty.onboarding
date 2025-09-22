import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// PATCH /api/forwarded-schedules/{id}/reject - Reject a forwarded schedule
export const PATCH = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  const body = await req.json();
  const { data } = await backendApi.patch(
    req,
    `/api/v1/forwarded-schedules/${params.id}/reject`,
    body
  );
  return NextResponse.json(data, { status: 200 });
});