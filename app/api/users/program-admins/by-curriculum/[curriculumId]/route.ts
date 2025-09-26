import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

interface RouteParams {
  params: {
    curriculumId: string;
  };
}

// GET program administrators by curriculum ID
export const GET = withAPIHandler(async (req: NextRequest, { params }: RouteParams) => {
  const { curriculumId } = params;

  console.log("🔍 Fetching program admins for curriculum:", curriculumId);

  try {
    // Step 1: Get the curriculum details to find the institute
    const curriculumResponse = await backendApi.get(req, `/api/v1/curriculum/${curriculumId}`);
    const curriculumData = curriculumResponse.data?.data || curriculumResponse.data;

    if (!curriculumData) {
      console.log("❌ Curriculum not found");
      return NextResponse.json({
        success: false,
        message: "Curriculum not found",
        data: []
      }, { status: 404 });
    }

    console.log("✅ Curriculum found:", {
      curriculumId: curriculumData.id,
      programId: curriculumData.program?.id,
      programName: curriculumData.program?.name,
      instituteId: curriculumData.program?.institute?.id,
      instituteName: curriculumData.program?.institute?.name,
      instituteShortName: curriculumData.program?.institute?.shortName
    });

    const instituteId = curriculumData.program?.institute?.id;

    if (!instituteId) {
      console.log("⚠️ No institute found for curriculum");
      return NextResponse.json({
        success: false,
        message: "No institute found for this curriculum",
        data: []
      }, { status: 404 });
    }

    // Step 2: Get all users with PROGRAM_ADMIN role
    const usersResponse = await backendApi.get(req, `/api/v1/users?role=PROGRAM_ADMIN&size=100`);
    const usersData = usersResponse.data?.data?.content || usersResponse.data?.content || [];

    console.log("📊 Found PROGRAM_ADMIN users:", usersData.length);

    // Step 3: Filter users who belong to the same institute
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

            // Check if faculty belongs to the same institute as the curriculum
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
      instituteName: curriculumData.program?.institute?.name,
      count: programAdminsInInstitute.length,
      admins: programAdminsInInstitute.map(a => a.facultyName || a.username)
    });

    return NextResponse.json({
      success: true,
      message: `Found ${programAdminsInInstitute.length} Program Administrator(s) for this curriculum's institute`,
      data: programAdminsInInstitute
    }, { status: 200 });

  } catch (error: any) {
    console.error("Error fetching program admins by curriculum:", error);

    // Fallback to original backend endpoint if available
    try {
      const { data } = await backendApi.get(req, `/api/v1/users/program-admins/by-curriculum/${curriculumId}`);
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