import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mock database
let curricula = [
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
  try {
    return NextResponse.json(curricula);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch curricula" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.program || !body.effectivity || !body.status) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newCurriculum = {
      id: `CUR${String(curricula.length + 1).padStart(3, "0")}`,
      ...body,
    };
    
    curricula.push(newCurriculum);
    return NextResponse.json(newCurriculum, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create curriculum" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.id || !body.program || !body.effectivity || !body.status) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const index = curricula.findIndex((c) => c.id === body.id);
    if (index === -1) {
      return NextResponse.json(
        { error: "Curriculum not found" },
        { status: 404 }
      );
    }

    curricula[index] = body;
    return NextResponse.json(body);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update curriculum" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Curriculum ID is required" },
        { status: 400 }
      );
    }

    const index = curricula.findIndex((c) => c.id === id);
    if (index === -1) {
      return NextResponse.json(
        { error: "Curriculum not found" },
        { status: 404 }
      );
    }

    curricula = curricula.filter((c) => c.id !== id);
    return NextResponse.json({ message: "Curriculum deleted successfully" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete curriculum" },
      { status: 500 }
    );
  }
}
