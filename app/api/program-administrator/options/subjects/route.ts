import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const GET = withAPIHandler(async (req: NextRequest) => {
  // Get required params for filtering subjects
  const curriculumId = req.nextUrl.searchParams.get("curriculumId");
  const semester = req.nextUrl.searchParams.get("semester");
  const yearLevel = req.nextUrl.searchParams.get("yearLevel");

  if (!curriculumId || !semester || !yearLevel) {
    return NextResponse.json({
      error: "Curriculum ID, semester, and year level are required"
    }, { status: 400 });
  }

  // Build the endpoint URL with filters
  const endpoint = `/api/v1/program-administrator/options/subjects?curriculumId=${curriculumId}&semester=${semester}&yearLevel=${yearLevel}`;

  const { data } = await backendApi.get(req, endpoint);
  return NextResponse.json(data, { status: 200 });
});