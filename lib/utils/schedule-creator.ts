import api from "@/lib/api";

/**
 * Gets creator information for a schedule from the backend
 * @param curriculumId Curriculum ID
 * @param academicYear Academic year
 * @param semester Semester
 * @param sectionId Section ID
 * @returns Creator name or default
 */
export async function getScheduleCreator(
  curriculumId: string,
  academicYear: string,
  semester: string,
  sectionId: string
): Promise<{ name: string; type: string; instituteId?: string }> {
  try {
    console.log("🔍 getScheduleCreator called with:", {
      curriculumId,
      academicYear,
      semester,
      sectionId
    });

    // Try the direct approach first (temporary solution)
    const directResponse = await fetch('/api/schedule/creator-direct', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        curriculumId,
        academicYear,
        semester,
        sectionId
      })
    });

    if (directResponse.ok) {
      const directData = await directResponse.json();
      console.log("✅ Direct creator lookup result:", directData);
      if (directData.creatorName && directData.creatorName !== "Program Administrator") {
        return {
          name: directData.creatorName,
          type: directData.creatorType || 'PROGRAM_ADMIN',
          instituteId: directData.creatorInstituteId
        };
      }
    }

    // Fallback to regular API
    const response = await fetch('/api/schedule/creator', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        curriculumId,
        academicYear,
        semester,
        sectionId
      })
    });

    if (response.ok) {
      const data = await response.json();
      console.log("📡 API creator lookup result:", data);
      if (data.creatorName) {
        return {
          name: data.creatorName,
          type: data.creatorType || 'PROGRAM_ADMIN',
          instituteId: data.creatorInstituteId
        };
      }
    }
  } catch (error) {
    console.warn('Could not fetch schedule creator:', error);
  }

  return { name: 'PROGRAM DIRECTOR', type: 'PROGRAM_ADMIN', instituteId: undefined };
}

/**
 * Enriches schedules with creator information
 * @param schedules Array of schedules to enrich
 * @returns Schedules with creator information added
 */
export async function enrichSchedulesWithCreator(schedules: any[]): Promise<any[]> {
  // If no schedules, return empty array
  if (!schedules || schedules.length === 0) {
    return schedules;
  }

  try {
    // Get unique curriculum, year, semester, section combinations
    const uniqueKeys = new Set(
      schedules.map(s => `${s.curriculumId}_${s.academicYear}_${s.semester}_${s.sectionId}`)
    );

    // For each unique combination, fetch creator info
    const creatorMap = new Map<string, { name: string; type: string }>();

    for (const key of uniqueKeys) {
      const [curriculumId, academicYear, semester, sectionId] = key.split('_');

      try {
        // Query for schedule creator using these parameters
        const response = await api.get(`/schedule`, {
          params: {
            curriculumId,
            academicYear,
            semester,
            sectionId,
            size: 1 // Just need one to get creator info
          }
        });

        // If we have data with creator info, store it
        if (response.data?.data?.content?.[0]) {
          const schedule = response.data.data.content[0];
          if (schedule.createdById || schedule.createdByName) {
            creatorMap.set(key, {
              name: schedule.createdByName || 'Unknown',
              type: schedule.createdByType || 'PROGRAM_ADMIN'
            });
          }
        }
      } catch (error) {
        console.warn(`Could not fetch creator for ${key}:`, error);
      }
    }

    // Enrich schedules with creator information
    return schedules.map(schedule => {
      const key = `${schedule.curriculumId}_${schedule.academicYear}_${schedule.semester}_${schedule.sectionId}`;
      const creator = creatorMap.get(key);

      if (creator) {
        return {
          ...schedule,
          createdByName: schedule.createdByName || creator.name,
          createdByType: schedule.createdByType || creator.type
        };
      }

      return schedule;
    });
  } catch (error) {
    console.error('Error enriching schedules with creator:', error);
    // Return original schedules if enrichment fails
    return schedules;
  }
}

/**
 * Gets the Program Administrator name for a specific institute
 * @param instituteId The institute ID
 * @param instituteShortName Optional institute short name for direct lookup
 * @returns The Program Admin name or default
 */
export async function getProgramAdminForInstitute(instituteId: string, instituteShortName?: string): Promise<string> {
  try {
    // Use provided short name or fall back to institute ID
    const searchValue = instituteShortName || instituteId;

    const response = await api.get(`/faculty`, {
      params: {
        institute: searchValue,  // Use short name when available, ID as fallback
        designation: 'PROGRAM_ADMINISTRATOR',
        status: 'ACTIVE',
        size: 1
      }
    });

    if (response.data?.data?.content?.[0]) {
      return response.data.data.content[0].name;
    }
  } catch (error) {
    console.warn('Could not fetch Program Admin:', error);
  }

  return 'PROGRAM DIRECTOR';
}

/**
 * Gets the creator information for a specific section
 * Flow: Section -> User (createdById) -> Faculty -> Name
 * @param sectionId The section ID
 * @returns Creator information including name, type, and institute
 */
export async function getSectionCreator(
  sectionId: string
): Promise<{ name: string; type: string; instituteId?: string }> {
  try {
    console.log("🔍 getSectionCreator called for section:", sectionId);

    const response = await fetch(`/api/sections/${sectionId}/creator`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (response.ok) {
      const data = await response.json();
      console.log("✅ Section creator fetched:", data);

      return {
        name: data.creatorName || 'PROGRAM DIRECTOR',
        type: data.creatorType || 'PROGRAM_ADMIN',
        instituteId: data.creatorInstituteId
      };
    } else {
      console.error("❌ Section creator API failed:", {
        status: response.status,
        statusText: response.statusText
      });

      // Try the test endpoint to see raw data
      try {
        const testResponse = await fetch(`/api/sections/${sectionId}/test-raw`);
        if (testResponse.ok) {
          const testData = await testResponse.json();
          console.log("🔍 RAW SECTION DATA FROM TEST ENDPOINT:", testData);
        }
      } catch (testError) {
        console.warn("Could not fetch test data:", testError);
      }
    }
  } catch (error) {
    console.error('❌ Could not fetch section creator - exception:', error);
  }

  return { name: 'PROGRAM DIRECTOR', type: 'PROGRAM_ADMIN', instituteId: undefined };
}

/**
 * Gets the Dean name for a specific institute
 * @param instituteId The institute ID
 * @param instituteShortName Optional institute short name for direct lookup
 * @returns The Dean's name and title or default
 */
export async function getDeanForInstitute(instituteId: string, instituteShortName?: string): Promise<{ name: string; title: string }> {
  try {
    console.log("🔍 === DEAN LOOKUP START ===");
    console.log("🔍 Fetching Dean for institute:", {
      instituteId,
      instituteShortName: instituteShortName || "not provided"
    });

    // Use provided short name or fall back to institute ID
    const searchValue = instituteShortName || instituteId;
    console.log("🔍 Using value for institute query:", searchValue);

    // First try to find faculty with DEAN designation
    // NOTE: Backend filters by institute SHORT NAME not ID!
    const response = await api.get(`/faculty`, {
      params: {
        institute: searchValue,  // Use short name when available, ID as fallback
        designation: 'DEAN',
        status: 'ACTIVE',
        size: 1
      }
    });

    console.log("📊 Dean API Response:", {
      hasData: !!response.data?.data,
      hasDirectData: !!response.data?.content,
      contentLength: response.data?.data?.content?.length || response.data?.content?.length || 0,
      firstResult: response.data?.data?.content?.[0] || response.data?.content?.[0]
    });

    // Handle different response structures from the backend
    let dean = null;
    if (response.data?.data?.content?.[0]) {
      dean = response.data.data.content[0];
    } else if (response.data?.content?.[0]) {
      dean = response.data.content[0];
    }

    if (dean) {
      console.log("✅ Dean found:", {
        name: dean.name,
        designation: dean.designation,
        instituteId: dean.institutePrimary?.id || dean.institute?.id,
        instituteName: dean.institutePrimary?.name || dean.institute?.name
      });
      return {
        name: dean.name,
        title: 'Dean'  // Always use proper case
      };
    }

    // If no DEAN found, try PROGRAM_ADMINISTRATOR as fallback
    console.log("⚠️ No DEAN found, trying PROGRAM_ADMINISTRATOR as fallback");
    const adminResponse = await api.get(`/faculty`, {
      params: {
        institute: searchValue,  // Use short name when available, ID as fallback
        designation: 'PROGRAM_ADMINISTRATOR',
        status: 'ACTIVE',
        size: 1
      }
    });

    console.log("📊 Program Admin API Response:", {
      hasData: !!adminResponse.data?.data,
      contentLength: adminResponse.data?.data?.content?.length || 0,
      firstResult: adminResponse.data?.data?.content?.[0]
    });

    if (adminResponse.data?.data?.content?.[0]) {
      const admin = adminResponse.data.data.content[0];
      console.log("✅ Program Administrator found as fallback Dean:", {
        name: admin.name,
        designation: admin.designation,
        instituteId: admin.institutePrimary?.id || admin.institute?.id
      });
      return {
        name: admin.name,
        title: 'Dean'
      };
    }

    console.log("⚠️ No Dean or Program Admin found for institute:", instituteId);
  } catch (error) {
    console.error('❌ Error fetching Dean for institute:', {
      instituteId,
      error: error instanceof Error ? error.message : error
    });
  }

  console.log("🔍 === DEAN LOOKUP END - Using default ===");

  // Return a more generic default if no Dean found
  return {
    name: 'Dean',
    title: 'Institute Dean'
  };
}