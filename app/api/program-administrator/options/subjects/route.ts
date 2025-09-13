import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const GET = withAPIHandler(async (req: NextRequest) => {
  // Get the course ID from query params (required)
  const courseId = req.nextUrl.searchParams.get("courseId");
  
  if (!courseId) {
    return NextResponse.json({ error: "Course ID is required" }, { status: 400 });
  }
  
  // Build the endpoint URL with course filter
  const endpoint = `/api/v1/program-administrator/options/subjects?courseId=${courseId}`;
  
  const { data } = await backendApi.get(req, endpoint);
  return NextResponse.json(data, { status: 200 });
});