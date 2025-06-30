import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";
import { buildPaginatedEndpoint } from "../utils/pagination-handler";

// GET all schedules
export const GET = withAPIHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  
  // Build query string with all parameters
  const params = new URLSearchParams();
  
  // Add all search params to the query
  searchParams.forEach((value, key) => {
    if (value) params.append(key, value);
  });
  
  const queryString = params.toString();
  const endpoint = queryString ? `/api/v1/schedules?${queryString}` : '/api/v1/schedules';
  
  const { data } = await backendApi.get(req, endpoint);
  return NextResponse.json(data, { status: 200 });
});

// POST new schedule
export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { data } = await backendApi.post(req, "/api/v1/schedules", body);
  return NextResponse.json(data, { status: 201 });
});