import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const params = new URLSearchParams(req.nextUrl.searchParams);
  const endpoint = `/api/v1/program-administrator/faculty/secondary?${params}`;

  const { data } = await backendApi.get(req, endpoint);
  return NextResponse.json(data);
});
