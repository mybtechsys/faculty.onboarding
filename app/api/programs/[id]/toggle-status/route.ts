import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database - shared reference
let programs = [
  {
    id: "PROG001",
    office: "College of Engineering",
    shortName: "BSCS",
    name: "Bachelor of Science in Computer Science",
    status: "active" as "active" | "inactive",
    focalPerson: "Dr. John Smith",
  },
  {
    id: "PROG002",
    office: "College of Business",
    shortName: "MBA",
    name: "Master of Business Administration",
    status: "active" as "active" | "inactive",
    focalPerson: "Dr. Jane Doe",
  },
];

// PATCH /api/programs/[id]/toggle-status
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const programIndex = programs.findIndex((p) => p.id === params.id);

  if (programIndex === -1) {
    return NextResponse.json({ error: "Program not found" }, { status: 404 });
  }

  // Toggle status
  programs[programIndex].status =
    programs[programIndex].status === "active" ? "inactive" : "active";

  return NextResponse.json(programs[programIndex]);
}
