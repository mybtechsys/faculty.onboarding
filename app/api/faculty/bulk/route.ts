import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { faculties } = body;

  if (!faculties || !Array.isArray(faculties)) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid request: faculties array is required"
      },
      { status: 400 }
    );
  }

  if (faculties.length === 0) {
    return NextResponse.json(
      {
        success: false,
        message: "No faculty records provided"
      },
      { status: 400 }
    );
  }

  // Prepare the data for the backend bulk upload endpoint
  // Backend expects FacultyBulkDto format
  const bulkData = {
    faculties: faculties.map(faculty => ({
      employeeNumber: faculty.employeeNumber,
      name: faculty.name,
      email: faculty.email,
      institute: faculty.institute,
      type: faculty.type || "FULL_TIME",
      designation: faculty.designation || "FACULTY",
      degreeLevel: faculty.degreeLevel || "MASTERS_DEGREE",
      status: faculty.status || "ACTIVE",
      username: faculty.username,
      password: faculty.password
    }))
  };

  try {
    // Call the backend bulk upload endpoint
    const response = await backendApi.post(req, "/api/v1/faculty/bulk", bulkData);

    // The backend returns a list of BulkUploadResult objects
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