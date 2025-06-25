import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const response = await backendApi.get(
    req,
    "/api/v1/faculty/program-directors"
  );
  
  // Extract the faculty data from the ApiResponse wrapper
  if (response.data?.data) {
    return NextResponse.json(response.data.data, { status: 200 });
  }
  
  return NextResponse.json(response.data, { status: 200 });
});
