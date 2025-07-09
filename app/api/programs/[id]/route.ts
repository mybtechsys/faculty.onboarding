import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const GET = withAPIHandler(
  async (req: NextRequest, context) => {
    const params = await context?.params;
    const id = params?.id;
    
    if (!id) {
      return NextResponse.json({ error: "Program ID is required" }, { status: 400 });
    }
    
    const response = await backendApi.get(req, `/api/v1/programs/${id}`);
    
    // Extract the program data from the ApiResponse wrapper
    if (response.data?.data) {
      return NextResponse.json(response.data.data, { status: 200 });
    }
    
    return NextResponse.json(response.data, { status: 200 });
  }
);

export const PUT = withAPIHandler(
  async (req: NextRequest, context) => {
    const params = await context?.params;
    const id = params?.id;
    
    if (!id) {
      return NextResponse.json({ error: "Program ID is required" }, { status: 400 });
    }
    
    const body = await req.json();
    const response = await backendApi.put(req, `/api/v1/programs/${id}`, body);
    
    // Extract the program data from the ApiResponse wrapper
    if (response.data?.data) {
      return NextResponse.json(response.data.data, { status: 200 });
    }
    
    return NextResponse.json(response.data, { status: 200 });
  }
);

export const DELETE = withAPIHandler(
  async (req: NextRequest, context) => {
    const params = await context?.params;
    const id = params?.id;
    
    if (!id) {
      return NextResponse.json({ error: "Program ID is required" }, { status: 400 });
    }
    
    await backendApi.delete(req, `/api/v1/programs/${id}`);
    return NextResponse.json({ success: true }, { status: 200 });
  }
);
