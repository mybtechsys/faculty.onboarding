import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { data } = await backendApi.post(req, "/api/v1/subjects/bulk-import", body);
  return NextResponse.json(data, { status: 200 });
});