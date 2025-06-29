import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// GET single section
export const GET = withAPIHandler(
  async (req: NextRequest, context) => {
    const { id } = await context?.params || {};
    const response = await backendApi.get(req, `/api/v1/sections/${id}`);
    return NextResponse.json(response.data, { status: 200 });
  }
);

// PUT update section
export const PUT = withAPIHandler(
  async (req: NextRequest, context) => {
    const { id } = await context?.params || {};
    const body = await req.json();
    
    // Transform curriculumId to curriculum for backend compatibility
    const transformedBody = {
      ...body,
      curriculum: body.curriculumId,
    };
    
    // Remove curriculumId as it's not expected by backend
    delete transformedBody.curriculumId;
    
    const { data } = await backendApi.put(req, `/api/v1/sections/${id}`, transformedBody);
    return NextResponse.json(data, { status: 200 });
  }
);

// DELETE section
export const DELETE = withAPIHandler(
  async (req: NextRequest, context) => {
    const { id } = await context?.params || {};
    await backendApi.delete(req, `/api/v1/sections/${id}`);
    return NextResponse.json({ message: "Section deleted successfully" }, { status: 200 });
  }
);