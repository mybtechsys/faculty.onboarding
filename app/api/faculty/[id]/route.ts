import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// GET single faculty
export const GET = withAPIHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const response = await backendApi.get(req, `/api/v1/faculty/${id}`);
    
    // Extract the faculty data from the ApiResponse wrapper
    if (response.data?.data) {
      return NextResponse.json(response.data.data, { status: 200 });
    }
    
    return NextResponse.json(response.data, { status: 200 });
  }
);

// PUT update faculty
export const PUT = withAPIHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const body = await req.json();
    const response = await backendApi.put(
      req,
      `/api/v1/faculty/${id}`,
      body
    );
    
    // Extract the faculty data from the ApiResponse wrapper
    if (response.data?.data) {
      return NextResponse.json(response.data.data, { status: 200 });
    }
    
    return NextResponse.json(response.data, { status: 200 });
  }
);

// DELETE faculty
export const DELETE = withAPIHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    await backendApi.delete(req, `/api/v1/faculty/${id}`);
    return NextResponse.json({ success: true }, { status: 200 });
  }
);
