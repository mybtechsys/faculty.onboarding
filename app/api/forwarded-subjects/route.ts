import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const params = new URLSearchParams(searchParams);
  const queryString = params.toString();
  const endpoint = queryString ? `/api/v1/forwarded-subjects?${queryString}` : '/api/v1/forwarded-subjects';

  const response = await backendApi.get(req, endpoint);
  return NextResponse.json(response.data);
});

export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const response = await backendApi.post(req, "/api/v1/forwarded-subjects", body);
  return NextResponse.json(response.data);
});