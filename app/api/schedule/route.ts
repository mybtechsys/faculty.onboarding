import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// Valid enum values for validation
const VALID_ENUMS = {
  days: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'],
  modalities: ['MODULAR', 'ONLINE', 'FACE_TO_FACE', 'BLENDED_FLEXIBLE', 'HYBRID'],
  semesters: ['FIRST_SEMESTER', 'SECOND_SEMESTER', 'SUMMER'],
  setTypes: ['NA', 'SET_A', 'SET_B', 'REGULAR', 'MAKEUP'],
  statuses: ['CREATED', 'PENDING', 'APPROVED', 'CANCELLED', 'FORWARDED', 'DISSOLVED', 'FINAL']
} as const;

/**
 * Validates enum fields and throws descriptive errors
 */
function validateEnums(body: any) {
  if (body.day && !VALID_ENUMS.days.includes(body.day.toUpperCase())) {
    throw new Error(`Invalid day: ${body.day}. Valid values: ${VALID_ENUMS.days.join(', ')}`);
  }
  if (body.modality && !VALID_ENUMS.modalities.includes(body.modality.toUpperCase())) {
    throw new Error(`Invalid modality: ${body.modality}. Valid values: ${VALID_ENUMS.modalities.join(', ')}`);
  }
  if (body.semester && !VALID_ENUMS.semesters.includes(body.semester.toUpperCase())) {
    throw new Error(`Invalid semester: ${body.semester}. Valid values: ${VALID_ENUMS.semesters.join(', ')}`);
  }
}

/**
 * Transforms frontend request body to match backend ScheduleDto
 */
function transformScheduleBody(body: any) {
  // Helper to ensure time is in HH:mm:ss format
  const normalizeTime = (time: string): string => {
    if (!time) return time;
    const parts = time.split(':');
    if (parts.length === 2) {
      // HH:mm format - add seconds
      return `${time}:00`;
    } else if (parts.length === 3) {
      // HH:mm:ss format - already has seconds, return as is
      return time;
    }
    // Unexpected format, return as is
    return time;
  };

  return {
    // Required fields
    curriculumId: body.curriculumId,
    academicYear: body.academicYear,
    assignedTo: body.assignedTo,
    courseId: body.courseId,

    // Time fields (convert HH:mm to HH:mm:ss if needed)
    timeFrom: normalizeTime(body.timeFrom),
    timeTo: normalizeTime(body.timeTo),
    
    // Time slot display fields
    ...(body.timeSlotFrom && { timeSlotFrom: body.timeSlotFrom }),
    ...(body.timeSlotTo && { timeSlotTo: body.timeSlotTo }),
    
    // Enum fields (ensure uppercase)
    day: body.day?.toString().toUpperCase().trim(),
    modality: body.modality?.toString().toUpperCase().trim(),
    semester: body.semester?.toString().toUpperCase().trim(),
    setType: body.setType?.toString().toUpperCase().trim(),
    scheduleStatus: body.scheduleStatus?.toString().toUpperCase().trim(),
    
    // Optional ID fields
    ...(body.facultyId && { facultyId: body.facultyId }),
    ...(body.sectionId && { sectionId: body.sectionId }),
    ...(body.roomId && { roomId: body.roomId }),
    ...(body.subjectId && { subjectId: body.subjectId }),

    // Display name fields
    facultyName: body.facultyName || "",
    roomName: body.roomName || "",
    courseName: body.courseName || "",

    // Numeric fields
    units: parseInt(body.units?.toString() || "0", 10),
    lec: parseInt(body.lec?.toString() || "0", 10),
    lab: parseInt(body.lab?.toString() || "0", 10),
    prep: parseInt(body.prep?.toString() || "0", 10),

    // Split schedule fields (CRITICAL for duplicate functionality)
    ...(body.isSplitSchedule !== undefined && { isSplitSchedule: body.isSplitSchedule }),
    ...(body.parentScheduleId && { parentScheduleId: body.parentScheduleId }),

    // Overload flag
    ...(body.isOverload !== undefined && { isOverload: body.isOverload }),
  };
}

// GET all schedules
export const GET = withAPIHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);

  // Build query string
  const params = new URLSearchParams();
  searchParams.forEach((value, key) => {
    if (value) params.append(key, value);
  });

  const endpoint = params.toString()
    ? `/api/v1/schedules?${params}`
    : '/api/v1/schedules';

  const { data } = await backendApi.get(req, endpoint);

  // Transform the response to include creator information if available
  if (data?.content && Array.isArray(data.content)) {
    data.content = data.content.map((schedule: any) => ({
      ...schedule,
      // Map backend creator fields to frontend fields
      createdById: schedule.createdById || schedule.created_by_id,
      createdByName: schedule.createdByName || schedule.created_by_name,
      createdByType: schedule.createdByType || schedule.created_by_type
    }));
  } else if (Array.isArray(data)) {
    // Handle non-paginated response
    const transformed = data.map((schedule: any) => ({
      ...schedule,
      // Map backend creator fields to frontend fields
      createdById: schedule.createdById || schedule.created_by_id,
      createdByName: schedule.createdByName || schedule.created_by_name,
      createdByType: schedule.createdByType || schedule.created_by_type
    }));
    return NextResponse.json(transformed, { status: 200 });
  }

  return NextResponse.json(data, { status: 200 });
});

// POST new schedule
export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  
  // Validate enum fields
  validateEnums(body);
  
  // Transform body to match backend DTO
  const transformedBody = transformScheduleBody(body);
  
  try {
    const { data } = await backendApi.post(req, "/api/v1/schedules", transformedBody);
    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    // Handle specific DayOfWeek enum errors
    if (error.response?.data?.error?.includes('DayOfWeek')) {
      throw new Error(`Day of week conversion failed. Expected: ${VALID_ENUMS.days.join(', ')}. Received: ${transformedBody.day}`);
    }
    throw error;
  }
});