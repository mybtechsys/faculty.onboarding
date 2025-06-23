import { backendApi } from "../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// GET single course
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const response = await backendApi.get(req, `/api/v1/courses/${params.id}`);
    return NextResponse.json(response.data, { status: 200 });
  } catch (error) {
    console.error("API Error:", error);
    if (error instanceof Error) {
      return NextResponse.json(
        { message: error.message, error: "Internal Server Error" },
        { status: 500 }
      );
    }
    return NextResponse.json(
      {
        message: "An unexpected error occurred",
        error: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}

// PUT update course
export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const body = await req.json();
    const { data } = await backendApi.put(
      req,
      `/api/v1/courses/${params.id}`,
      body
    );
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("API Error:", error);
    if (error instanceof Error) {
      return NextResponse.json(
        { message: error.message, error: "Internal Server Error" },
        { status: 500 }
      );
    }
    return NextResponse.json(
      {
        message: "An unexpected error occurred",
        error: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}

// DELETE course
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    await backendApi.delete(req, `/api/v1/courses/${params.id}`);
    return NextResponse.json(
      { message: "Course deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("API Error:", error);
    if (error instanceof Error) {
      return NextResponse.json(
        { message: error.message, error: "Internal Server Error" },
        { status: 500 }
      );
    }
    return NextResponse.json(
      {
        message: "An unexpected error occurred",
        error: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
