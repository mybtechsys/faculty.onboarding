import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5050';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Forward request to Spring Boot backend
    const response = await fetch(`${BACKEND_URL}/api/v1/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: body.username || body.email.split('@')[0], // Use email prefix as username if not provided
        email: body.email,
        password: body.password,
        firstName: body.firstName || body.name?.split(' ')[0] || '',
        lastName: body.lastName || body.name?.split(' ')[1] || '',
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        data,
        { status: response.status }
      );
    }

    // Return success response
    return NextResponse.json({
      success: true,
      data: data.data,
      message: data.message || 'Registration successful',
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to register',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}