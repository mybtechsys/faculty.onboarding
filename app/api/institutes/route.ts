import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  
  // Extract pagination parameters
  const params = new URLSearchParams();
  
  // Add pagination params if they exist
  const page = searchParams.get('page');
  const size = searchParams.get('size');
  const sortBy = searchParams.get('sortBy');
  const sortDirection = searchParams.get('sortDirection');
  
  if (page) params.append('page', page);
  if (size) params.append('size', size);
  if (sortBy) params.append('sortBy', sortBy);
  if (sortDirection) params.append('sortDirection', sortDirection);
  
  const queryString = params.toString();
  const endpoint = queryString ? `/api/v1/institutes?${queryString}` : '/api/v1/institutes';
  
  const { data } = await backendApi.get(req, endpoint);
  return NextResponse.json(data, { status: 200 });
});

export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { data } = await backendApi.post(req, "/api/v1/institutes", body);
  return NextResponse.json(data, { status: 201 });
});
