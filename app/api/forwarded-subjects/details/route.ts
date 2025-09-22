import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const subjectId = searchParams.get("subjectId");
  const sectionId = searchParams.get("sectionId");

  if (!subjectId || !sectionId) {
    return NextResponse.json({ error: "Subject ID and Section ID are required" }, { status: 400 });
  }

  const response = await backendApi.get(req, `/api/v1/forwarded-subjects/details?subjectId=${subjectId}&sectionId=${sectionId}`);
  return NextResponse.json(response.data);
});