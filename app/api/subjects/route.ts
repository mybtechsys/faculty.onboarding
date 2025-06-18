import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database
const subjects = [
  {
    id: "SUB001",
    code: "CS101",
    name: "Introduction to Computer Science",
    units: 3,
    description: "Basic concepts of computer science",
    prerequisites: [],
    status: "active",
  },
  {
    id: "SUB002",
    code: "CS201",
    name: "Data Structures and Algorithms",
    units: 4,
    description: "Study of data structures and algorithms",
    prerequisites: ["CS101"],
    status: "active",
  },
];

export async function GET() {
  return NextResponse.json(subjects);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const newSubject = {
    id: `SUB${String(subjects.length + 1).padStart(3, "0")}`,
    ...body,
  };
  subjects.push(newSubject);
  return NextResponse.json(newSubject, { status: 201 });
}
