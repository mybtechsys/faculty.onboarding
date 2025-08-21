import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// POST check overload
export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  
  // Pass through to backend check-overload endpoint
  const { data } = await backendApi.post(req, "/api/v1/schedules/check-overload", body);
  return NextResponse.json(data, { status: 200 });
});