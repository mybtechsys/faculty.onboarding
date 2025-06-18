import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database
const profiles = [
  {
    id: "PROF001",
    firstName: "Michael",
    lastName: "Scott",
    email: "m.scott@dundermifflin.com",
    title: "Associate Professor",
    department: "Computer Science",
    officeLocation: "Science Building, Room 302",
    officeHours: "Mon/Wed 2-4pm, Tue 10am-12pm",
    phoneNumber: "(555) 123-4567",
    bio: "Dr. Michael Scott is an Associate Professor in the Department of Computer Science.",
    researchInterests: "Artificial Intelligence, Machine Learning",
    teachingAreas: "Introduction to Computer Science, Data Structures",
  },
];

export async function GET(request: NextRequest) {
  const email = request.headers.get("x-user-email");
  const profile = profiles.find((p) => p.email === email);

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  return NextResponse.json(profile);
}

export async function PUT(request: NextRequest) {
  const email = request.headers.get("x-user-email");
  const body = await request.json();
  const index = profiles.findIndex((p) => p.email === email);

  if (index === -1) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  profiles[index] = { ...profiles[index], ...body };
  return NextResponse.json(profiles[index]);
}
