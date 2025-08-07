import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const response = await backendApi.get(req, "/api/v1/dashboard/stats/top-institutes");
  return NextResponse.json(response.data.data, { status: 200 });
});