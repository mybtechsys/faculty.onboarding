import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const curriculumId = searchParams.get("curriculumId");
  const semester = searchParams.get("semester");
  
  // Build query params
  const params = new URLSearchParams();
  params.append("size", "1000");
  if (curriculumId) params.append("curriculumId", curriculumId);
  if (semester) params.append("semester", semester);
  
  const endpoint = `/api/v1/courses?${params}`;
  const { data } = await backendApi.get(req, endpoint);
  
  // Transform the response to dropdown format
  let options = [];
  
  // Handle paginated response
  if (data?.data?.content && Array.isArray(data.data.content)) {
    options = data.data.content.map((course: any) => ({
      id: course.id,
      name: course.name,
      code: course.code,
      units: course.units
    }));
  }
  // Handle direct array response
  else if (data?.data && Array.isArray(data.data)) {
    options = data.data.map((course: any) => ({
      id: course.id,
      name: course.name,
      code: course.code,
      units: course.units
    }));
  }
  
  return NextResponse.json({ data: options }, { status: 200 });
});