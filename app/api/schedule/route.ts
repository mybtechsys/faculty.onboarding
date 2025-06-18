import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database
const schedules = [
  {
    id: "SCH001",
    subject: "Introduction to Computer Science",
    section: "A",
    days: "MWF",
    time: "9:00 AM - 10:30 AM",
    room: "Science Building Room 101",
    instructor: "Dr. John Smith",
    status: "active",
  },
  {
    id: "SCH002",
    subject: "Data Structures",
    section: "B",
    days: "TTh",
    time: "1:00 PM - 2:30 PM",
    room: "Engineering Building Lab 201",
    instructor: "Dr. Jane Doe",
    status: "active",
  },
];

export async function GET() {
  return NextResponse.json(schedules);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const newSchedule = {
    id: `SCH${String(schedules.length + 1).padStart(3, "0")}`,
    ...body,
  };
  schedules.push(newSchedule);
  return NextResponse.json(newSchedule, { status: 201 });
}
