import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const { data } = await backendApi.get(req, "/api/v1/program-administrator/statistics");
  return NextResponse.json(data);
});