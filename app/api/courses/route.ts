import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";
import { buildPaginatedEndpoint } from "../utils/pagination-handler";

// GET all courses
export const GET = withAPIHandler(async (req: NextRequest) => {
  const endpoint = buildPaginatedEndpoint('/api/v1/courses', req);
  const { data } = await backendApi.get(req, endpoint);
  return NextResponse.json(data, { status: 200 });
});

// POST new course
export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { data } = await backendApi.post(req, "/api/v1/courses", body);
  return NextResponse.json(data, { status: 201 });
});