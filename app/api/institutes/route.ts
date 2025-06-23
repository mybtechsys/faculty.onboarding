import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const { data } = await backendApi.get(req, "/api/v1/institutes");
  return NextResponse.json(data, { status: 200 });
});

export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { data } = await backendApi.post(req, "/api/v1/institutes", body);
  return NextResponse.json(data, { status: 201 });
});
