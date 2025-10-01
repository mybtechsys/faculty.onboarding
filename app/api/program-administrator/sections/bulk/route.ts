import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { sections } = body;

  // Prepare the data for the backend bulk upload endpoint
  const bulkData = {
    sections: sections.map((section: any) => ({
      curriculum: section.curriculum,
      sectionName: section.sectionName,
      academicYear: section.academicYear || "",
      semester: section.semester,
      yearLevel: section.yearLevel,
      status: section.status || "ACTIVE"
    }))
  };

  try {
    const response = await backendApi.post(req, "/api/v1/program-administrator/sections/bulk", bulkData);
    const results = response.data?.data || [];
    return NextResponse.json({
      success: true,
      message: response.data?.message || "Bulk upload processed",
      data: results
    }, { status: 200 });
  } catch (error: any) {
    console.error('Bulk upload error:', error);
    return NextResponse.json({
      success: false,
      message: error.response?.data?.message || error.message || "Failed to process bulk upload",
      data: []
    }, { status: error.response?.status || 500 });
  }
});
