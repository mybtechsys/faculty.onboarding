import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const academicYear = searchParams.get("academicYear");
  const semester = searchParams.get("semester");
  const curriculumId = searchParams.get("curriculumId");
  
  // Build query params
  const params = new URLSearchParams();
  params.append("size", "1000");
  if (academicYear) params.append("academicYear", academicYear);
  if (semester) params.append("semester", semester);
  if (curriculumId) params.append("curriculumId", curriculumId);
  
  const endpoint = `/api/v1/sections?${params}`;
  const { data } = await backendApi.get(req, endpoint);
  
  // Transform the response to dropdown format
  let options = [];
  
  // Handle paginated response
  if (data?.data?.content && Array.isArray(data.data.content)) {
    options = data.data.content.map((section: any) => ({
      id: section.id,
      name: section.name,
      yearLevel: section.yearLevel,
      scheduleCount: section.scheduleCount || 0,
      room: section.room,
      faculty: section.faculty,
      course: section.course,
      curriculum: section.curriculum
    }));
  }
  // Handle direct array response
  else if (data?.data && Array.isArray(data.data)) {
    options = data.data.map((section: any) => ({
      id: section.id,
      name: section.name,
      yearLevel: section.yearLevel,
      scheduleCount: section.scheduleCount || 0,
      room: section.room,
      faculty: section.faculty,
      course: section.course,
      curriculum: section.curriculum
    }));
  }
  
  return NextResponse.json({ data: options }, { status: 200 });
});