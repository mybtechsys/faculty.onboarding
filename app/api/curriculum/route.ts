import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// GET all curriculum
export const GET = withAPIHandler(async (req: NextRequest) => {
  const response = await backendApi.get(req, "/api/v1/curriculum");
  return NextResponse.json(response.data, { status: 200 });
});

// POST new curriculum
export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { data } = await backendApi.post(req, "/api/v1/curriculum", body);
  return NextResponse.json(data, { status: 201 });
});