import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

interface RouteParams {
  params: {
    instituteId: string;
  };
}

// GET program administrators by institute ID
export const GET = withAPIHandler(async (req: NextRequest, { params }: RouteParams) => {
  const { instituteId } = params;

  console.log("🔍 Fetching program admins for institute:", instituteId);

  try {
    // Step 1: Verify the institute exists
    const instituteResponse = await backendApi.get(req, `/api/v1/institutes/${instituteId}`);
    const instituteData = instituteResponse.data?.data || instituteResponse.data;

    if (!instituteData) {
      console.log("❌ Institute not found");
      return NextResponse.json({
        success: false,
        message: "Institute not found",
        data: []
      }, { status: 404 });
    }

    console.log("✅ Institute found:", {
      instituteId: instituteData.id,
      instituteName: instituteData.name,
      instituteShortName: instituteData.shortName
    });

    // Step 2: Get all users with PROGRAM_ADMIN role
    const usersResponse = await backendApi.get(req, `/api/v1/users?role=PROGRAM_ADMIN&size=100`);
    const usersData = usersResponse.data?.data?.content || usersResponse.data?.content || [];

    console.log("📊 Found PROGRAM_ADMIN users:", usersData.length);

    // Step 3: Filter users who belong to the specified institute
    const programAdminsInInstitute = [];

    for (const user of usersData) {
      // Check if user has a facultyId
      if (user.facultyId) {
        try {
          // Fetch faculty details to check institute
          const facultyResponse = await backendApi.get(req, `/api/v1/faculty/${user.facultyId}`);
          const facultyData = facultyResponse.data?.data || facultyResponse.data;

          if (facultyData) {
            const facultyInstituteId = facultyData.institutePrimary?.id || facultyData.institute?.id;

            console.log("🔍 Checking faculty:", {
              facultyName: facultyData.name,
              facultyInstituteId,
              targetInstituteId: instituteId,
              matches: facultyInstituteId === instituteId
            });

            // Check if faculty belongs to the specified institute
            if (facultyInstituteId === instituteId) {
              programAdminsInInstitute.push({
                id: user.id,
                username: user.username,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                facultyId: user.facultyId,
                facultyName: facultyData.name,
                designation: facultyData.designation,
                instituteName: facultyData.institutePrimary?.name || facultyData.institute?.name
              });

              console.log("✅ Added Program Admin:", {
                username: user.username,
                facultyName: facultyData.name,
                institute: facultyData.institutePrimary?.name
              });
            }
          }
        } catch (error) {
          console.warn(`Could not fetch faculty details for user ${user.username}:`, error);
        }
      }
    }

    console.log("📋 Final Program Admins for institute:", {
      instituteId,
      instituteName: instituteData.name,
      count: programAdminsInInstitute.length,
      admins: programAdminsInInstitute.map(a => a.facultyName || a.username)
    });

    return NextResponse.json({
      success: true,
      message: `Found ${programAdminsInInstitute.length} Program Administrator(s) for ${instituteData.name}`,
      data: programAdminsInInstitute
    }, { status: 200 });

  } catch (error: any) {
    console.error("Error fetching program admins by institute:", error);

    // Fallback to original backend endpoint if available
    try {
      const { data } = await backendApi.get(req, `/api/v1/users/program-admins/${instituteId}`);
      return NextResponse.json(data, { status: 200 });
    } catch (fallbackError) {
      return NextResponse.json({
        success: false,
        message: "Failed to fetch program administrators",
        data: []
      }, { status: 500 });
    }
  }
});