import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const response = await backendApi.get(req, "/api/v1/faculty/program-administrators");
  
  // Extract the faculty data from the ApiResponse wrapper
  if (response.data?.data) {
    return NextResponse.json(response.data.data, { status: 200 });
  }
  
  // Fallback to the response if no wrapper
  return NextResponse.json(response.data, { status: 200 });
});