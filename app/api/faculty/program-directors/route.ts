import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const { data } = await backendApi.get(
    req,
    "/api/v1/faculty/program-directors"
  );
  return NextResponse.json(data, { status: 200 });
});
