import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";
import { buildPaginatedEndpoint } from "../utils/pagination-handler";

// GET all sections
export const GET = withAPIHandler(async (req: NextRequest) => {
  const endpoint = buildPaginatedEndpoint('/api/v1/sections', req);
  const { data } = await backendApi.get(req, endpoint);
  return NextResponse.json(data, { status: 200 });
});

// POST new section
export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  
  // Backend expects curriculumId, not curriculum object
  // Remove any curriculum object if it exists and ensure curriculumId is present
  const { curriculum, ...cleanBody } = body;
  
  const { data } = await backendApi.post(req, "/api/v1/sections", cleanBody);
  return NextResponse.json(data, { status: 201 });
});