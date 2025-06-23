import { NextRequest, NextResponse } from "next/server";

type ApiHandler = (
  req: NextRequest,
  context?: { params?: Promise<{ [key: string]: string }> }
) => Promise<NextResponse>;

export function withAPIHandler(handler: ApiHandler) {
  return async (
    req: NextRequest,
    context?: { params?: Promise<{ [key: string]: string }> }
  ) => {
    try {
      // Add any global middleware logic here (auth, logging, etc.)
      return await handler(req, context);
    } catch (error) {
      console.error("API Error:", error);

      // Handle different types of errors
      if (error instanceof Error) {
        return NextResponse.json(
          {
            message: error.message,
            error: "Internal Server Error",
          },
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
  };
}
