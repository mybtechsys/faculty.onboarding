import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const searchParams = req.nextUrl.searchParams;
  const params = new URLSearchParams();

  // Add query parameters from the request
  if (searchParams.get("curriculumId")) {
    params.append("curriculumId", searchParams.get("curriculumId")!);
  }
  if (searchParams.get("yearLevel")) {
    params.append("yearLevel", searchParams.get("yearLevel")!);
  }
  if (searchParams.get("semester")) {
    params.append("semester", searchParams.get("semester")!);
  }

  const response = await backendApi.get(
    req,
    `/api/v1/program-administrator/subjects?${params.toString()}`
  );
  return NextResponse.json(response.data);
});