import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";
import { buildPaginatedEndpoint } from "../utils/pagination-handler";

// GET all schedules
export const GET = withAPIHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  
  console.log("=== SCHEDULE GET API ===");
  console.log("Search params received:", Object.fromEntries(searchParams.entries()));
  
  // Build query string with all parameters
  const params = new URLSearchParams();
  
  // Add all search params to the query
  searchParams.forEach((value, key) => {
    if (value) params.append(key, value);
  });
  
  const queryString = params.toString();
  const endpoint = queryString ? `/api/v1/schedules?${queryString}` : '/api/v1/schedules';
  
  console.log("Backend endpoint:", endpoint);
  console.log("========================");
  
  const { data } = await backendApi.get(req, endpoint);
  
  console.log("Backend response structure:", {
    hasData: !!data,
    dataType: typeof data,
    hasDataProp: !!data?.data,
    hasContent: !!data?.data?.content,
    contentLength: data?.data?.content?.length || 0,
    totalElements: data?.data?.totalElements
  });
  
  return NextResponse.json(data, { status: 200 });
});

// POST new schedule
export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  
  // Transform the request body to match backend expectations
  const transformedBody = {
    ...body,
    // Convert time strings to proper format for LocalTime (HH:mm:ss)
    timeFrom: body.timeFrom + ":00", // Convert "08:00" to "08:00:00"
    timeTo: body.timeTo + ":00",     // Convert "08:30" to "08:30:00"
    
    // Backend expects these as enum strings (no transformation needed)
    modality: body.modality,           // e.g., "FACE_TO_FACE" 
    setType: body.setType,             // e.g., "NA"
    semester: body.semester,           // e.g., "FIRST_SEMESTER"
    day: body.day,                     // e.g., "MONDAY"
    scheduleStatus: body.scheduleStatus, // e.g., "CREATED"
    
    // Handle optional fields properly - remove empty strings and convert to null if needed
    ...(body.facultyId && body.facultyId !== "" ? { facultyId: body.facultyId } : {}),
    ...(body.sectionId && body.sectionId !== "" ? { sectionId: body.sectionId } : {}),
    ...(body.roomId && body.roomId !== "" ? { roomId: body.roomId } : {}),
  };
  
  console.log("=== SCHEDULE API ROUTE ===");
  console.log("Original request body:", JSON.stringify(body, null, 2));
  console.log("Transformed request body:", JSON.stringify(transformedBody, null, 2));
  console.log("Request headers:", req.headers.get('content-type'));
  console.log("=========================");
  
  try {
    const { data } = await backendApi.post(req, "/api/v1/schedules", transformedBody);
    console.log("Backend response:", JSON.stringify(data, null, 2));
    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error("Backend API Error:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        data: error.config?.data
      }
    });
    
    // Re-throw the error to be handled by withAPIHandler
    throw error;
  }
});