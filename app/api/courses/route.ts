import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database
const courses = [
  {
    id: "CS101",
    name: "Introduction to Computer Science",
    code: "CS101",
    units: 3,
    description: "Basic concepts of computer science",
    status: "active",
  },
  {
    id: "CS201",
    name: "Data Structures and Algorithms",
    code: "CS201",
    units: 4,
    description: "Study of data structures and algorithms",
    status: "active",
  },
];

export async function GET() {
  return NextResponse.json(courses);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const newCourse = {
    id: body.code,
    ...body,
  };
  courses.push(newCourse);
  return NextResponse.json(newCourse, { status: 201 });
}
