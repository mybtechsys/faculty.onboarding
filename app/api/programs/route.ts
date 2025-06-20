import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database
let programs = [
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

// GET /api/programs
export async function GET() {
  return NextResponse.json(programs);
}

// POST /api/programs
export async function POST(request: NextRequest) {
  const body = await request.json();
  const newProgram = {
    id: `PROG${String(programs.length + 1).padStart(3, "0")}`,
    ...body,
  };
  programs.push(newProgram);
  return NextResponse.json(newProgram, { status: 201 });
}

// PUT /api/programs (for updating)
export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id, ...updateData } = body;

  const programIndex = programs.findIndex((program) => program.id === id);
  if (programIndex === -1) {
    return NextResponse.json({ error: "Program not found" }, { status: 404 });
  }

  programs[programIndex] = { ...programs[programIndex], ...updateData };
  return NextResponse.json(programs[programIndex]);
}

// DELETE /api/programs (for deleting)
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { error: "Program ID is required" },
      { status: 400 }
    );
  }

  const programIndex = programs.findIndex((program) => program.id === id);
  if (programIndex === -1) {
    return NextResponse.json({ error: "Program not found" }, { status: 404 });
  }

  programs.splice(programIndex, 1);
  return NextResponse.json({ message: "Program deleted successfully" });
}
