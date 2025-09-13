import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

// GET single schedule
export const GET = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  try {
    const response = await backendApi.get(
      req,
      `/api/v1/program-administrator/schedules/${params.id}`
    );
    
    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching schedule:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch schedule" },
      { status: error.response?.status || 500 }
    );
  }
});

// PUT update schedule
export const PUT = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  try {
    const body = await req.json();
    
    const response = await backendApi.put(
      req,
      `/api/v1/program-administrator/schedules/${params.id}`,
      body
    );
    
    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error("Error updating schedule:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update schedule" },
      { status: error.response?.status || 500 }
    );
  }
});

// DELETE schedule
export const DELETE = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  try {
    const response = await backendApi.delete(
      req,
      `/api/v1/program-administrator/schedules/${params.id}`
    );
    
    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error("Error deleting schedule:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete schedule" },
      { status: error.response?.status || 500 }
    );
  }
});