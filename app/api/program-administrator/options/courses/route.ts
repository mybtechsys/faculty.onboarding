import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const GET = withAPIHandler(async (req: NextRequest) => {
  // Get the curriculum ID from query params if provided
  const curriculumId = req.nextUrl.searchParams.get("curriculumId");
  
  // Build the endpoint URL with optional curriculum filter
  let endpoint = "/api/v1/program-administrator/options/courses";
  if (curriculumId) {
    endpoint += `?curriculumId=${curriculumId}`;
  }
  
  const { data } = await backendApi.get(req, endpoint);
  return NextResponse.json(data, { status: 200 });
});