import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const { data } = await backendApi.get(req, "/api/v1/sections/available-program-admins");
  return NextResponse.json(data, { status: 200 });
});