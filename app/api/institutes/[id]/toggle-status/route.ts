import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const PATCH = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;
  const { data } = await backendApi.patch(req, `/api/v1/institutes/${id}/toggle-status`);
  return NextResponse.json(data, { status: 200 });
});
