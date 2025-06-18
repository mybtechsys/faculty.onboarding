import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database - replace with your actual database
let institutes = [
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

// GET /api/institutes/:id
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const institute = institutes.find((inst) => inst.id === id);

  if (!institute) {
    return NextResponse.json({ error: "Institute not found" }, { status: 404 });
  }

  return NextResponse.json(institute);
}

// PUT /api/institutes/:id
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const index = institutes.findIndex((inst) => inst.id === id);

  if (index === -1) {
    return NextResponse.json({ error: "Institute not found" }, { status: 404 });
  }

  institutes[index] = { ...institutes[index], ...body };
  return NextResponse.json(institutes[index]);
}

// DELETE /api/institutes/:id
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const index = institutes.findIndex((inst) => inst.id === id);

  if (index === -1) {
    return NextResponse.json({ error: "Institute not found" }, { status: 404 });
  }

  institutes = institutes.filter((inst) => inst.id !== id);
  return NextResponse.json({ success: true });
}
