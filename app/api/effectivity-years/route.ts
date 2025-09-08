import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { buildPaginatedEndpoint } from "../utils/pagination-handler";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const endpoint = buildPaginatedEndpoint("/api/v1/effectivity-years", req);
  const response = await backendApi.get(req, endpoint);
  return NextResponse.json(response.data, { status: 200 });
});

export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const response = await backendApi.post(req, "/api/v1/effectivity-years", body);
  return NextResponse.json(response.data, { status: 201 });
});