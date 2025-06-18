import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database
const curricula = [
  {
    id: "CUR001",
    program: "Computer Science",
    effectivity: "2023-2024",
    status: "active",
  },
  {
    id: "CUR002",
    program: "Master of Business Administration",
    effectivity: "2022-2023",
    status: "active",
  },
];

export async function GET() {
  return NextResponse.json(curricula);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const newCurriculum = {
    id: `CUR${String(curricula.length + 1).padStart(3, "0")}`,
    ...body,
  };
  curricula.push(newCurriculum);
  return NextResponse.json(newCurriculum, { status: 201 });
}
