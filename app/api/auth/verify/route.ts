import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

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

export async function GET(request: NextRequest) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: "No token provided" },
        { status: 401 }
      );
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const { payload } = await jwtVerify(token, secret);

    // Find user
    const user = users.find(u => u.id === payload.id);
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Return user data
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Token verification error:', error);
    return NextResponse.json(
      { error: "Invalid token" },
      { status: 401 }
    );
  }
} 