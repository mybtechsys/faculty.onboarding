import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";

export async function GET(req: NextRequest) {
  try {
    // Get search parameters from URL
    const searchParams = req.nextUrl.searchParams;
    const subjectCode = searchParams.get('code');

    if (!subjectCode) {
      return NextResponse.json(
        {
          success: false,
          message: "Subject code is required",
          data: null,
        },
        { status: 400 }
      );
    }

    console.log(`[API] Step 1: Searching for subject with code: ${subjectCode}`);

    // Step 1: Find subject by code
    const subjectsResponse = await backendApi.get(req, `/api/v1/subjects?search=${encodeURIComponent(subjectCode)}`);
    const subjectsData = subjectsResponse.data?.data || subjectsResponse.data;

    let subjects = [];
    if (subjectsData?.content) {
      subjects = subjectsData.content;
    } else if (Array.isArray(subjectsData)) {
      subjects = subjectsData;
    }

    // Find exact code match
    const subject = subjects.find((s: any) =>
      s.code?.toUpperCase() === subjectCode.toUpperCase()
    );

    if (!subject) {
      return NextResponse.json({
        success: true,
        message: "No subject found",
        data: {
          subject: null,
          schedules: []
        }
      });
    }

    console.log(`[API] Step 2: Found subject - ID: ${subject.id}, Code: ${subject.code}, Name: ${subject.name}`);

    // Step 2: Get schedules for this subject ID
    console.log(`[API] Step 3: Fetching schedules for subject ID: ${subject.id}`);

    const schedulesResponse = await backendApi.get(req, `/api/v1/schedules?subjectId=${subject.id}`);
    const schedulesData = schedulesResponse.data?.data || schedulesResponse.data;

    let schedules = [];
    if (schedulesData?.content) {
      schedules = schedulesData.content;
    } else if (Array.isArray(schedulesData)) {
      schedules = schedulesData;
    }

    console.log(`[API] Step 4: Found ${schedules.length} schedules`);

    // Step 3: Format schedules for frontend
    const formattedSchedules = schedules.map((schedule: any) => ({
      id: schedule.id,
      day: schedule.day,
      startTime: schedule.timeFrom,
      endTime: schedule.timeTo,
      status: schedule.scheduleStatus || "ACTIVE",
      isLecture: schedule.lec > 0,
      isLaboratory: schedule.lab > 0,
      section: {
        id: schedule.sectionId,
        name: schedule.sectionName
      },
      room: schedule.roomId ? {
        id: schedule.roomId,
        roomNumber: schedule.roomName,
        location: null
      } : null,
      faculty: schedule.facultyId ? {
        id: schedule.facultyId,
        name: schedule.facultyName
      } : null,
      units: schedule.units,
      modality: schedule.modality,
      semester: schedule.semester,
      academicYear: schedule.academicYear
    }));

    // Return the result
    return NextResponse.json({
      success: true,
      message: "Data retrieved successfully",
      data: {
        subject: subject,
        schedules: formattedSchedules
      }
    });

  } catch (error: any) {
    console.error('[API] Subject search error:', error);

    return NextResponse.json(
      {
        success: false,
        message: error.response?.data?.message || error.message || "Failed to search subjects",
        data: null,
      },
      { status: error.response?.status || 500 }
    );
  }
}