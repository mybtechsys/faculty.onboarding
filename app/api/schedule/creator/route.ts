import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

/**
 * Fetches the creator information for schedules
 * This endpoint queries schedules and returns the creator details
 */
export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { curriculumId, academicYear, semester, sectionId } = body;

  console.log("📥 Schedule creator API called with:", {
    curriculumId,
    academicYear,
    semester,
    sectionId
  });

  if (!curriculumId || !academicYear || !semester || !sectionId) {
    console.log("❌ Missing required parameters");
    return NextResponse.json(
      { error: "Missing required parameters" },
      { status: 400 }
    );
  }

  try {
    // Query schedules with these specific parameters
    const params = new URLSearchParams({
      curriculumId,
      academicYear,
      semester,
      sectionId,
      size: "1" // We only need one schedule to get creator info
    });

    const { data } = await backendApi.get(
      req,
      `/api/v1/schedules?${params}`
    );

    console.log("📊 Backend response:", {
      hasData: !!data,
      hasContent: !!data?.content,
      contentLength: data?.content?.length,
      firstSchedule: data?.content?.[0]
    });

    // Extract creator information from the first schedule
    let creatorName = "PROGRAM DIRECTOR";
    let creatorType = "PROGRAM_ADMIN";
    let creatorId = null;

    if (data?.content?.[0]) {
      const schedule = data.content[0];
      console.log("🔍 Schedule found, checking creator fields:", {
        createdById: schedule.createdById,
        createdBy: schedule.createdBy,
        created_by_id: schedule.created_by_id,
        createdByName: schedule.createdByName,
        created_by_name: schedule.created_by_name,
        createdByType: schedule.createdByType,
        created_by_type: schedule.created_by_type
      });

      // Check for creator fields in the schedule
      if (schedule.createdById || schedule.createdBy) {
        creatorId = schedule.createdById || schedule.createdBy;
        creatorType = schedule.createdByType || "PROGRAM_ADMIN";

        // If we have a creator ID, try to fetch the user details
        if (creatorId) {
          try {
            const userResponse = await backendApi.get(
              req,
              `/api/v1/users/${creatorId}`
            );

            if (userResponse.data) {
              const user = userResponse.data;
              // Construct full name from first and last name
              const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
              creatorName = fullName || user.username || "PROGRAM DIRECTOR";
              console.log("✅ User details fetched:", {
                userId: creatorId,
                firstName: user.firstName,
                lastName: user.lastName,
                fullName: creatorName,
                username: user.username
              });

              // Now try to get the faculty record for this user to find their institute
              let creatorInstituteId = null;
              if (user.facultyId) {
                console.log("📡 Fetching faculty record for user's facultyId:", user.facultyId);
                try {
                  const facultyResponse = await backendApi.get(
                    req,
                    `/api/v1/faculty/${user.facultyId}`
                  );

                  if (facultyResponse.data) {
                    const faculty = facultyResponse.data;
                    console.log("📊 Faculty record found:", {
                      facultyName: faculty.name,
                      designation: faculty.designation,
                      institutePrimaryId: faculty.institutePrimary?.id,
                      institutePrimaryName: faculty.institutePrimary?.name,
                      instituteId: faculty.institute?.id,
                      instituteName: faculty.institute?.name
                    });
                    // Get the institute ID from faculty's primary institute
                    creatorInstituteId = faculty.institutePrimary?.id || faculty.institute?.id;
                    console.log("✅ Creator's institute resolved:", {
                      facultyId: user.facultyId,
                      facultyName: faculty.name,
                      instituteName: faculty.institutePrimary?.name || faculty.institute?.name,
                      instituteId: creatorInstituteId
                    });
                  }
                } catch (facultyError) {
                  console.warn("Could not fetch faculty details for creator:", facultyError);
                }
              } else {
                console.log("⚠️ User has no facultyId linked");
              }

              // Return the enhanced creator info including institute
              return NextResponse.json({
                creatorId,
                creatorName,
                creatorType,
                creatorInstituteId,
                message: "Creator information with institute fetched successfully"
              });
            }
          } catch (userError) {
            console.warn("Could not fetch user details:", userError);
            // Try to use any name field from the schedule
            creatorName = schedule.createdByName || "PROGRAM DIRECTOR";
          }
        } else if (schedule.createdByName) {
          creatorName = schedule.createdByName;
        }
      }
    }

    // Try to get institute for any creator we found
    let creatorInstituteId = null;
    if (creatorId) {
      try {
        // First try to get user details
        const userResponse = await backendApi.get(
          req,
          `/api/v1/users/${creatorId}`
        );

        if (userResponse.data?.facultyId) {
          // Then get faculty details for institute
          const facultyResponse = await backendApi.get(
            req,
            `/api/v1/faculty/${userResponse.data.facultyId}`
          );

          if (facultyResponse.data) {
            creatorInstituteId = facultyResponse.data.institutePrimary?.id ||
                                facultyResponse.data.institute?.id;
          }
        }
      } catch (error) {
        console.warn("Could not fetch institute for creator:", error);
      }
    }

    console.log("📤 Returning creator info:", {
      creatorId,
      creatorName,
      creatorType,
      creatorInstituteId
    });

    return NextResponse.json({
      creatorId,
      creatorName,
      creatorType,
      creatorInstituteId,
      message: "Creator information fetched successfully"
    });
  } catch (error) {
    console.error("Error fetching schedule creator:", error);

    // Return default values on error
    return NextResponse.json({
      creatorName: "PROGRAM DIRECTOR",
      creatorType: "PROGRAM_ADMIN",
      message: "Using default creator information"
    });
  }
});