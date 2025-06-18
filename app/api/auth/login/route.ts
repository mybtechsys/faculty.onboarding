import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SignJWT } from 'jose';

// Mock user database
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
  process.env.JWT_SECRET || 'your-secret-key'
);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find user
    const user = users.find(u => u.email === email);
    if (!user || user.password !== password) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Create JWT token
    const token = await new SignJWT({
      id: user.id,
      email: user.email,
      role: user.role,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('24h')
      .sign(secret);

    // Return user data and token
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 