import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const params = new URLSearchParams(req.nextUrl.searchParams);
  const response = await backendApi.get(req, `/api/v1/system-settings?${params}`);
  return NextResponse.json(response.data);
});

export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const response = await backendApi.post(req, "/api/v1/system-settings", body);
  return NextResponse.json(response.data);
});