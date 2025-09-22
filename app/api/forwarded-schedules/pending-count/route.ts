import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// GET /api/forwarded-schedules/pending-count - Get pending forwards count
export const GET = withAPIHandler(async (req: NextRequest) => {
  const { data } = await backendApi.get(
    req,
    "/api/v1/forwarded-schedules/pending-count"
  );
  return NextResponse.json(data, { status: 200 });
});