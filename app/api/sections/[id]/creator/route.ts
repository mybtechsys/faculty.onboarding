import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";

/**
 * Fetches the creator information for a specific section
 * Flow: Section -> User (createdById) -> Faculty -> Name
 */
export const GET = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  const sectionId = params.id;

  console.log("📥 Section creator API called for section:", sectionId);

  if (!sectionId) {
    return NextResponse.json(
      { error: "Section ID is required" },
      { status: 400 }
    );
  }

  try {
    // Step 1: Fetch the section details
    console.log("🔍 Step 1: Fetching section details for ID:", sectionId);
    const sectionResponse = await backendApi.get(
      req,
      `/api/v1/sections/${sectionId}`
    );

    // Handle nested response structure (response.data.data)
    const sectionData = sectionResponse.data?.data || sectionResponse.data;

    if (!sectionData) {
      console.log("❌ Section not found");
      return NextResponse.json(
        { error: "Section not found" },
        { status: 404 }
      );
    }

    const section = sectionData;
    console.log("✅ Section found - RAW DATA:", section);
    console.log("✅ Section found - EXTRACTED:", {
      sectionName: section.name,
      createdById: section.createdById,
      createdByType: section.createdByType,
      created_by_id: section.created_by_id,
      created_by_type: section.created_by_type,
      hasCreatedBy: !!section.createdBy,
      allKeys: Object.keys(section).filter(k => k.toLowerCase().includes('creat'))
    });

    // Check if we have creator information (check both camelCase and snake_case)
    const creatorId = section.createdById || section.created_by_id;
    const creatorType = section.createdByType || section.created_by_type;

    if (!creatorId) {
      console.log("⚠️ Section has no creator ID in either format");
      return NextResponse.json({
        creatorName: "PROGRAM DIRECTOR",
        creatorType: "PROGRAM_ADMIN",
        message: "No creator information available for this section"
      });
    }

    // Store the values for use later
    section.createdById = creatorId;
    section.createdByType = creatorType;

    // Step 2: Fetch the user details using createdById
    console.log("🔍 Step 2: Fetching user details for ID:", section.createdById);
    let userName = null;
    let facultyId = null;
    let creatorInstituteId = null;

    try {
      const userResponse = await backendApi.get(
        req,
        `/api/v1/users/${section.createdById}`
      );

      // Handle nested response structure
      const userData = userResponse.data?.data || userResponse.data;

      if (userData) {
        const user = userData;
        console.log("✅ User found:", {
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          facultyId: user.facultyId,
          role: user.role
        });

        // Construct user's full name
        userName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username;
        facultyId = user.facultyId;

        // Step 3: Fetch faculty details if facultyId exists
        if (facultyId) {
          console.log("🔍 Step 3: Fetching faculty details for ID:", facultyId);
          try {
            const facultyResponse = await backendApi.get(
              req,
              `/api/v1/faculty/${facultyId}`
            );

            // Handle nested response structure
            const facultyData = facultyResponse.data?.data || facultyResponse.data;

            if (facultyData) {
              const faculty = facultyData;
              console.log("✅ Faculty found:", {
                facultyName: faculty.name,
                designation: faculty.designation,
                institutePrimary: faculty.institutePrimary?.name,
                institutePrimaryId: faculty.institutePrimary?.id
              });

              // Use faculty name as the final creator name
              const creatorName = faculty.name || userName;
              creatorInstituteId = faculty.institutePrimary?.id || faculty.institute?.id;

              // Use the faculty's actual designation to determine type
              const creatorType = faculty.designation === 'PROGRAM_ADMINISTRATOR' ? 'PROGRAM_ADMIN' :
                                 section.createdByType || "PROGRAM_ADMIN";

              console.log("📤 Returning section creator (from faculty):", {
                creatorName,
                creatorType,
                actualDesignation: faculty.designation,
                creatorInstituteId,
                sectionName: section.name
              });

              return NextResponse.json({
                creatorId: section.createdById,
                creatorName,
                creatorType,
                creatorInstituteId,
                designation: faculty.designation,
                message: "Section creator fetched successfully"
              });
            }
          } catch (facultyError) {
            console.warn("Could not fetch faculty details:", facultyError);
          }
        }

        // If no faculty record, return user name
        console.log("📤 Returning section creator (from user, no faculty):", {
          creatorName: userName,
          creatorType: section.createdByType || "PROGRAM_ADMIN"
        });

        return NextResponse.json({
          creatorId: section.createdById,
          creatorName: userName,
          creatorType: section.createdByType || "PROGRAM_ADMIN",
          creatorInstituteId: null,
          message: "Section creator fetched (user only)"
        });
      }
    } catch (userError) {
      console.warn("Could not fetch user details:", userError);
    }

    // Fallback if we can't get user details
    console.log("⚠️ Could not fetch complete creator details, using defaults");
    return NextResponse.json({
      creatorName: "PROGRAM DIRECTOR",
      creatorType: section.createdByType || "PROGRAM_ADMIN",
      message: "Using default creator information"
    });

  } catch (error) {
    console.error("Error fetching section creator:", error);
    return NextResponse.json(
      { error: "Failed to fetch section creator" },
      { status: 500 }
    );
  }
});