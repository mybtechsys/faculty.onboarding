import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const GET = withAPIHandler(async (req: NextRequest) => {
  // Get query parameters for pagination
  const params = new URLSearchParams(req.nextUrl.searchParams);
  const endpoint = `/api/v1/program-administrator/sections?${params}`;
  
  const { data } = await backendApi.get(req, endpoint);
  return NextResponse.json(data, { status: 200 });
});

export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { data } = await backendApi.post(
    req,
    "/api/v1/program-administrator/sections",
    body
  );
  return NextResponse.json(data, { status: 201 });
});