import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const response = await backendApi.get(
    req,
    "/api/v1/faculty/program-directors"
  );
  
  // Return the data directly in ApiResponse format for consistency
  return NextResponse.json({
    success: true,
    data: response.data?.data || response.data || [],
    message: "Program directors retrieved successfully"
  }, { status: 200 });
});
