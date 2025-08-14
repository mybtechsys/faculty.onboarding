import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  // Fetch schedules and rooms data
  const [schedulesRes, roomsRes] = await Promise.all([
    backendApi.get(req, "/api/v1/schedules?size=200"),
    backendApi.get(req, "/api/v1/rooms?size=100"),
  ]);

  const schedulesList = schedulesRes.data.content || [];
  const roomsList = roomsRes.data.content || [];

    // Day-wise distribution
    const dayDistribution: Record<string, number> = {};
    const timeSlotDistribution: Record<string, number> = {};
    const roomUtilization: Record<string, number> = {};

    schedulesList.forEach((schedule: any) => {
      // Count by day
      const day = schedule.dayOfWeek || "MONDAY";
      dayDistribution[day] = (dayDistribution[day] || 0) + 1;

      // Count by time slot
      const timeSlot = getTimeSlotLabel(schedule.timeSlotFrom);
      timeSlotDistribution[timeSlot] = (timeSlotDistribution[timeSlot] || 0) + 1;

      // Count by room
      const roomName = schedule.roomName || "Online";
      roomUtilization[roomName] = (roomUtilization[roomName] || 0) + 1;
    });

    // Convert day distribution to chart format
    const daysOrder = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
    const dayChartData = daysOrder.map(day => ({
      day: day.charAt(0) + day.slice(1).toLowerCase(),
      schedules: dayDistribution[day] || 0,
      abbreviation: day.substring(0, 3),
    }));

    // Convert time slot distribution to chart format
    const timeSlotChartData = Object.entries(timeSlotDistribution)
      .map(([slot, count]) => ({
        timeSlot: slot,
        schedules: count,
      }))
      .sort((a, b) => {
        const timeOrder = ["Morning", "Afternoon", "Evening"];
        return timeOrder.indexOf(a.timeSlot) - timeOrder.indexOf(b.timeSlot);
      });

    // Room utilization chart data (top 10 most used rooms)
    const roomChartData = Object.entries(roomUtilization)
      .map(([room, count]) => ({
        room: room.length > 15 ? room.substring(0, 15) + "..." : room,
        schedules: count,
        utilization: Math.round((count / (5 * 8)) * 100), // Assuming 5 days, 8 slots per day
      }))
      .sort((a, b) => b.schedules - a.schedules)
      .slice(0, 10);

    // Schedule status distribution
    const statusDistribution: Record<string, number> = {};
    schedulesList.forEach((schedule: any) => {
      const status = schedule.scheduleStatus || "ACTIVE";
      statusDistribution[status] = (statusDistribution[status] || 0) + 1;
    });

    // Academic term distribution
    const termDistribution: Record<string, number> = {};
    schedulesList.forEach((schedule: any) => {
      const term = schedule.term || "FIRST";
      termDistribution[term] = (termDistribution[term] || 0) + 1;
    });

    const termChartData = Object.entries(termDistribution)
      .map(([term, count]) => ({
        term: term.toLowerCase().replace(/_/g, " "),
        schedules: count,
        percentage: Math.round((count / schedulesList.length) * 100),
      }));

    // Calculate peak hours
    const hourlyDistribution: Record<number, number> = {};
    schedulesList.forEach((schedule: any) => {
      const hour = Math.floor((schedule.timeSlotFrom || 16) / 2); // Convert slot to hour (0-23)
      hourlyDistribution[hour] = (hourlyDistribution[hour] || 0) + 1;
    });

    const peakHours = Object.entries(hourlyDistribution)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([hour]) => {
        const h = parseInt(hour);
        return `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? 'PM' : 'AM'}`;
      });

    // Calculate statistics
    const totalSchedules = schedulesList.length;
    const activeSchedules = statusDistribution["ACTIVE"] || 0;
    const averageSchedulesPerDay = totalSchedules > 0 
      ? Math.round(totalSchedules / Object.keys(dayDistribution).length) 
      : 0;
    const roomOccupancyRate = roomsList.length > 0 
      ? Math.round((Object.keys(roomUtilization).length / roomsList.length) * 100) 
      : 0;

  const responseData = {
    success: true,
    data: {
        dayDistribution: dayChartData,
        timeSlotDistribution: timeSlotChartData,
        roomUtilization: roomChartData,
        termDistribution: termChartData,
        statistics: {
          totalSchedules,
          activeSchedules,
          averageSchedulesPerDay,
          roomOccupancyRate,
          peakHours,
          totalRooms: roomsList.length,
          utilizationRate: Math.round((activeSchedules / totalSchedules) * 100),
      },
    },
  };
  
  return NextResponse.json(responseData, { status: 200 });
});

function getTimeSlotLabel(slot: number): string {
  if (slot < 24) return "Morning"; // 6 AM - 12 PM (slots 12-23)
  if (slot < 36) return "Afternoon"; // 12 PM - 6 PM (slots 24-35)
  return "Evening"; // 6 PM onwards (slots 36+)
}