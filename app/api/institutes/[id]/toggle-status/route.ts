import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database - replace with your actual database
const institutes = [
  {
    id: "INS001",
    shortName: "MIT",
    name: "Massachusetts Institute of Technology",
    location: "Cambridge, MA",
    status: "active",
  },
  {
    id: "INS002",
    shortName: "Stanford",
    name: "Stanford University",
    location: "Stanford, CA",
    status: "active",
  },
];

// PATCH /api/institutes/:id/toggle-status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const index = institutes.findIndex((inst) => inst.id === id);

  if (index === -1) {
    return NextResponse.json({ error: "Institute not found" }, { status: 404 });
  }

  institutes[index] = {
    ...institutes[index],
    status: institutes[index].status === "active" ? "inactive" : "active",
  };

  return NextResponse.json(institutes[index]);
}
