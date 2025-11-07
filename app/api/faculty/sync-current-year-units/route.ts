import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const POST = withAPIHandler(async (req: NextRequest) => {
  const response = await backendApi.post(req, "/api/v1/faculty/sync-current-year-units");
  return NextResponse.json(response.data, { status: 200 });
});
