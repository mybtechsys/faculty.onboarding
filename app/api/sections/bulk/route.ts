import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { sections } = body;

  if (!sections || !Array.isArray(sections)) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid request: sections array is required"
      },
      { status: 400 }
    );
  }

  if (sections.length === 0) {
    return NextResponse.json(
      {
        success: false,
        message: "No section records provided"
      },
      { status: 400 }
    );
  }

  // Prepare the data for the backend bulk upload endpoint
  const bulkData = {
    sections: sections.map(section => ({
      curriculum: section.curriculum,
      sectionName: section.sectionName,
      academicYear: section.academicYear,
      semester: section.semester,
      yearLevel: section.yearLevel,
      programAdmin: section.programAdmin,
      status: section.status || "ACTIVE"
    }))
  };

  try {
    // Call the backend bulk upload endpoint
    const response = await backendApi.post(req, "/api/v1/sections/bulk", bulkData);

    // The backend returns a list of SectionBulkUploadResult objects
    const results = response.data?.data || [];

    // Return the results from the backend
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
