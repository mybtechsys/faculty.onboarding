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
): Promise<{ name: string; type: string }> {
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
          type: directData.creatorType || 'PROGRAM_ADMIN'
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
          type: data.creatorType || 'PROGRAM_ADMIN'
        };
      }
    }
  } catch (error) {
    console.warn('Could not fetch schedule creator:', error);
  }

  return { name: 'PROGRAM DIRECTOR', type: 'PROGRAM_ADMIN' };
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
 * @returns The Program Admin name or default
 */
export async function getProgramAdminForInstitute(instituteId: string): Promise<string> {
  try {
    const response = await api.get(`/faculty`, {
      params: {
        institutePrimaryId: instituteId,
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
 * Gets the Dean name for a specific institute
 * @param instituteId The institute ID
 * @returns The Dean's name and title or default
 */
export async function getDeanForInstitute(instituteId: string): Promise<{ name: string; title: string }> {
  try {
    console.log("🔍 Fetching Dean for institute:", instituteId);

    // First try to find faculty with DEAN designation
    const response = await api.get(`/faculty`, {
      params: {
        institutePrimaryId: instituteId,
        designation: 'DEAN',
        status: 'ACTIVE',
        size: 1
      }
    });

    if (response.data?.data?.content?.[0]) {
      const dean = response.data.data.content[0];
      console.log("✅ Dean found:", dean.name);
      return {
        name: dean.name,
        title: dean.designation || 'Dean'
      };
    }

    // If no DEAN found, try PROGRAM_ADMINISTRATOR as fallback
    console.log("⚠️ No DEAN found, trying PROGRAM_ADMINISTRATOR");
    const adminResponse = await api.get(`/faculty`, {
      params: {
        institutePrimaryId: instituteId,
        designation: 'PROGRAM_ADMINISTRATOR',
        status: 'ACTIVE',
        size: 1
      }
    });

    if (adminResponse.data?.data?.content?.[0]) {
      const admin = adminResponse.data.data.content[0];
      console.log("✅ Program Administrator found as Dean:", admin.name);
      return {
        name: admin.name,
        title: 'Dean'
      };
    }
  } catch (error) {
    console.warn('Could not fetch Dean for institute:', error);
  }

  // Return default if no Dean found
  return {
    name: 'REINA T. PAYONGAYONG, MIT',
    title: 'Dean'
  };
}