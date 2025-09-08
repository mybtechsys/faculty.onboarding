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

  // Process faculty records and prepare for backend
  const results = [];
  const errors = [];

  // Process each faculty record individually for better error handling
  for (const faculty of faculties) {
    try {
      // First, try to find the institute by name
      let instituteId = null;
      try {
        const instituteResponse = await backendApi.get(req, `/api/v1/institutes?search=${encodeURIComponent(faculty.institute)}&size=1`);
        const institutes = instituteResponse.data?.data?.content || [];
        if (institutes.length > 0) {
          instituteId = institutes[0].id;
        }
      } catch (error) {
        console.error(`Failed to find institute for ${faculty.institute}:`, error);
      }

      if (!instituteId) {
        results.push({
          success: false,
          email: faculty.email,
          name: faculty.name,
          error: `Institute "${faculty.institute}" not found`
        });
        continue;
      }

      // Prepare faculty data for backend
      // Parse the name into components
      const nameParts = faculty.name.trim().split(' ');
      let firstName = "";
      let middleName = "";
      let lastName = "";
      
      if (nameParts.length === 1) {
        // Only one name part
        firstName = nameParts[0];
        lastName = nameParts[0];
      } else if (nameParts.length === 2) {
        // Two parts: first and last
        firstName = nameParts[0];
        lastName = nameParts[1];
      } else {
        // Three or more parts: first, middle(s), last
        firstName = nameParts[0];
        lastName = nameParts[nameParts.length - 1];
        middleName = nameParts.slice(1, -1).join(' ');
      }
      
      const facultyData = {
        firstName: firstName,
        middleName: middleName,
        lastName: lastName,
        email: faculty.email,
        institutePrimaryId: instituteId,
        type: faculty.type || "FULL_TIME",
        designation: faculty.designation || "FACULTY",
        degreeLevel: faculty.degreeLevel || "MASTERS_DEGREE",  // Default to MASTERS_DEGREE if not provided
        status: faculty.status || "ACTIVE",
        // Generate a unique employee ID for each faculty
        employeeId: `EMP${Date.now()}${Math.floor(Math.random() * 10000)}`,
        // Set default password (should be changed on first login)
        password: "TempPass123!",
        contactNumber: "+639000000000", // Required field - using default Philippines format
        personalEmail: faculty.email, // Use work email as personal email initially
      };

      // Create the faculty member
      const response = await backendApi.post(req, "/api/v1/faculty", facultyData);
      
      if (response.data?.success !== false) {
        results.push({
          success: true,
          email: faculty.email,
          name: faculty.name,
          message: "Faculty created successfully"
        });
      } else {
        results.push({
          success: false,
          email: faculty.email,
          name: faculty.name,
          error: response.data?.message || "Failed to create faculty"
        });
      }
    } catch (error: any) {
      console.error(`Error creating faculty ${faculty.email}:`, error);
      
      // Check if it's a duplicate error
      if (error.response?.status === 409 || error.response?.data?.message?.includes("already exists")) {
        results.push({
          success: false,
          email: faculty.email,
          name: faculty.name,
          error: "Faculty with this email already exists"
        });
      } else {
        results.push({
          success: false,
          email: faculty.email,
          name: faculty.name,
          error: error.response?.data?.message || error.message || "Failed to create faculty"
        });
      }
    }
  }

  // Return the results
  const successCount = results.filter(r => r.success).length;
  const failCount = results.filter(r => !r.success).length;

  return NextResponse.json({
    success: true,
    message: `Processed ${faculties.length} records: ${successCount} successful, ${failCount} failed`,
    data: results
  }, { status: 200 });
});