import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database
const programs = [
  {
    id: "PROG001",
    office: "College of Engineering",
    shortName: "BSCS",
    name: "Bachelor of Science in Computer Science",
    status: "active",
    focalPerson: "Dr. John Smith",
  },
  {
    id: "PROG002",
    office: "College of Business",
    shortName: "MBA",
    name: "Master of Business Administration",
    status: "active",
    focalPerson: "Dr. Jane Doe",
  },
];

export async function GET() {
  return NextResponse.json(programs);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const newProgram = {
    id: `PROG${String(programs.length + 1).padStart(3, "0")}`,
    ...body,
  };
  programs.push(newProgram);
  return NextResponse.json(newProgram, { status: 201 });
}
