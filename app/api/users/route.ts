import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database
const users = [
  {
    id: "USR001",
    email: "michael.scott@example.com",
    firstName: "Michael",
    lastName: "Scott",
    role: "faculty",
    status: "active",
    lastLogin: "2024-02-20T10:00:00Z",
  },
  {
    id: "USR002",
    email: "jim.halpert@example.com",
    firstName: "Jim",
    lastName: "Halpert",
    role: "faculty",
    status: "active",
    lastLogin: "2024-02-20T09:30:00Z",
  },
];

export async function GET() {
  return NextResponse.json(users);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const newUser = {
    id: `USR${String(users.length + 1).padStart(3, "0")}`,
    ...body,
    lastLogin: new Date().toISOString(),
  };
  users.push(newUser);
  return NextResponse.json(newUser, { status: 201 });
}
