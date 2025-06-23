import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database - import from parent route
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

// GET /api/programs/[id]
export async function GET(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params;
  const program = programs.find((p) => p.id === params.id);
  if (!program) {
    return NextResponse.json({ error: "Program not found" }, { status: 404 });
  }
  return NextResponse.json(program);
}

// PUT /api/programs/[id]
export async function PUT(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params;
  const body = await request.json();
  const programIndex = programs.findIndex((p) => p.id === params.id);

  if (programIndex === -1) {
    return NextResponse.json({ error: "Program not found" }, { status: 404 });
  }

  programs[programIndex] = { ...programs[programIndex], ...body };
  return NextResponse.json(programs[programIndex]);
}

// DELETE /api/programs/[id]
export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params;
  const programIndex = programs.findIndex((p) => p.id === params.id);

  if (programIndex === -1) {
    return NextResponse.json({ error: "Program not found" }, { status: 404 });
  }

  programs.splice(programIndex, 1);
  return NextResponse.json({ message: "Program deleted successfully" });
}
