import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";

export async function GET(req: NextRequest) {
  try {
    const response = await backendApi.get(req, "/actuator/health");

    if (response.status === 200) {
      return NextResponse.json({
        status: "healthy",
        backend: "connected",
        timestamp: new Date().toISOString()
      });
    }

    return NextResponse.json(
      {
        status: "unhealthy",
        backend: "not responding properly",
        timestamp: new Date().toISOString()
      },
      { status: 503 }
    );
  } catch (error) {
    console.error("Health check failed:", error);

    return NextResponse.json(
      {
        status: "error",
        backend: "disconnected",
        message: "Cannot connect to backend server on port 5050",
        timestamp: new Date().toISOString()
      },
      { status: 503 }
    );
  }
}