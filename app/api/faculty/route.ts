import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// GET all faculty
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
  const endpoint = queryString ? `/api/v1/faculty?${queryString}` : '/api/v1/faculty';
  
  const response = await backendApi.get(req, endpoint);
  
  // The backend returns an ApiResponse wrapper with data containing a Page object
  // Extract the content array from the paginated response
  if (response.data?.data?.content) {
    // Return just the array of faculty for the current implementation
    return NextResponse.json(response.data.data.content, { status: 200 });
  }
  
  // Fallback to empty array if no content
  return NextResponse.json([], { status: 200 });
});

// POST new faculty
export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const response = await backendApi.post(req, "/api/v1/faculty", body);
  
  // Extract the faculty data from the ApiResponse wrapper
  if (response.data?.data) {
    return NextResponse.json(response.data.data, { status: 201 });
  }
  
  // Fallback to the response if no wrapper
  return NextResponse.json(response.data, { status: 201 });
});
