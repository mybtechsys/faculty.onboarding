import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  
  // Pass the request to backend to check room availability
  // The backend should handle the logic of checking conflicts
  try {
    const { data } = await backendApi.post(req, "/api/v1/schedules/check-room-availability", body);
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    // If backend doesn't have this endpoint or doesn't support POST, we'll handle it locally
    if (error.response?.status === 404 || 
        error.response?.status === 405 || 
        error.response?.status === 500 ||
        error.message?.includes('not found') ||
        error.response?.data?.data?.error?.includes('not supported')) {
      // Fallback: Get schedules to check availability locally
      const { 
        academicYear, 
        semester, 
        day, 
        timeFrom, 
        timeTo,
        curriculumId,
        rooms  // Accept the already-filtered rooms from frontend
      } = body;

      try {
        // Get all schedules for the given parameters
        const params = new URLSearchParams({
          academicYear: academicYear || '',
          semester: semester || '',
          size: '1000'
        });
        
        const schedulesResponse = await backendApi.get(req, `/api/v1/schedules?${params}`);
        const schedules = schedulesResponse.data?.data?.content || [];

        // Use the rooms passed from frontend (already filtered by institute)
        const allRooms = rooms || [];
        
        // If no rooms provided
        if (allRooms.length === 0) {
          return NextResponse.json({ 
            success: true,
            message: "No rooms available for this curriculum",
            data: []
          }, { status: 200 });
        }

        // Check conflicts for each room
        const roomsWithAvailability = allRooms.map((room: any) => {
          // Find if this room has a conflict at the specified time
          const conflict = schedules.find((schedule: any) => {
            if (schedule.roomId !== room.id || 
                schedule.day !== day ||
                schedule.academicYear !== academicYear ||
                schedule.semester !== semester) {
              return false;
            }

            // Check time overlap (convert times to minutes for easier comparison)
            const toMinutes = (timeStr: string) => {
              const [hours, minutes] = timeStr.split(':').map(Number);
              return hours * 60 + minutes;
            };

            const schedStart = toMinutes(schedule.timeFrom || '00:00');
            const schedEnd = toMinutes(schedule.timeTo || '00:00');
            const checkStart = toMinutes(timeFrom || '00:00');
            const checkEnd = toMinutes(timeTo || '00:00');

            // Check for overlap
            return (
              (checkStart >= schedStart && checkStart < schedEnd) ||
              (checkEnd > schedStart && checkEnd <= schedEnd) ||
              (checkStart <= schedStart && checkEnd >= schedEnd)
            );
          });

          return {
            id: room.id,
            roomNumber: room.roomNumber,
            roomName: room.roomName || room.roomNumber,
            location: room.location,
            capacity: room.capacity,
            isAvailable: !conflict,
            conflict: conflict ? {
              sectionName: conflict.sectionName,
              facultyName: conflict.facultyName,
              courseName: conflict.courseName,
              timeSlotFrom: conflict.timeSlotFrom,
              timeSlotTo: conflict.timeSlotTo
            } : null
          };
        });

        // Sort: available rooms first, then by room number
        roomsWithAvailability.sort((a: any, b: any) => {
          if (a.isAvailable !== b.isAvailable) {
            return a.isAvailable ? -1 : 1;
          }
          return (a.roomNumber || '').localeCompare(b.roomNumber || '');
        });
        
        // Check if all rooms are occupied
        const availableRooms = roomsWithAvailability.filter((r: any) => r.isAvailable);
        if (availableRooms.length === 0 && roomsWithAvailability.length > 0) {
          return NextResponse.json({ 
            success: true,
            message: "All rooms are occupied for this time slot. Please select a different time.",
            data: roomsWithAvailability // Still return rooms with conflict info
          }, { status: 200 });
        }

        return NextResponse.json({ 
          success: true,
          data: roomsWithAvailability 
        }, { status: 200 });

      } catch (fallbackError: any) {
        console.error("Fallback room availability check failed:", fallbackError);
        return NextResponse.json(
          { 
            success: false, 
            message: "Failed to check room availability",
            error: fallbackError.message 
          },
          { status: 500 }
        );
      }
    }
    
    // Re-throw other errors
    throw error;
  }
});