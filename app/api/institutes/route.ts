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

// GET /api/institutes
export async function GET() {
  return NextResponse.json(institutes);
}

// POST /api/institutes
export async function POST(request: NextRequest) {
  const body = await request.json();
  const newInstitute = {
    id: `INS${String(institutes.length + 1).padStart(3, "0")}`,
    ...body,
  };
  institutes.push(newInstitute);
  return NextResponse.json(newInstitute, { status: 201 });
}
