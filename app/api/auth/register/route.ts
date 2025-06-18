import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SignJWT } from "jose";

// Mock user database - in production, this would be a real database
const users = [
  {
    id: "USR001",
    email: "michael.scott@example.com",
    password: "password123", // In production, this would be hashed
    firstName: "Michael",
    lastName: "Scott",
    role: "faculty",
  },
  {
    id: "USR002",
    email: "jim.halpert@example.com",
    password: "password123", // In production, this would be hashed
    firstName: "Jim",
    lastName: "Halpert",
    role: "faculty",
  },
];

// Secret key for JWT - in production, use environment variable
const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "your-secret-key"
);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, firstName, lastName, role = "faculty" } = body;

    // Validate input
    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Check if user already exists
    if (users.some((u) => u.email === email)) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 409 }
      );
    }

    // Create new user
    const newUser = {
      id: `USR${String(users.length + 1).padStart(3, "0")}`,
      email,
      password, // In production, hash this password
      firstName,
      lastName,
      role,
    };

    users.push(newUser);

    // Create JWT token
    const token = await new SignJWT({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("24h")
      .sign(secret);

    // Return user data and token
    return NextResponse.json(
      {
        user: {
          id: newUser.id,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          role: newUser.role,
        },
        token,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
