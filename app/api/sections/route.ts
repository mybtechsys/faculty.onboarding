import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database
const sections = [
  {
    id: "SEC001",
    curriculum: "Computer Science",
    academicYear: "2023-2024",
    semester: "1st Semester",
    yearLevel: "1st Year",
    name: "Section A",
    status: "active",
  },
  {
    id: "SEC002",
    curriculum: "Computer Science",
    academicYear: "2023-2024",
    semester: "1st Semester",
    yearLevel: "2nd Year",
    name: "Section B",
    status: "active",
  },
];

export async function GET() {
  return NextResponse.json(sections);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const newSection = {
    id: `SEC${String(sections.length + 1).padStart(3, "0")}`,
    ...body,
  };
  sections.push(newSection);
  return NextResponse.json(newSection, { status: 201 });
}
