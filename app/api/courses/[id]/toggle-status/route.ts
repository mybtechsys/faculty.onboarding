import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// PATCH toggle course status
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const { data } = await backendApi.patch(
      req,
      `/api/v1/courses/${params.id}/toggle-status`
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
