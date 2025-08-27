import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('query');
  
  if (!query || query.trim().length === 0) {
    return NextResponse.json({ 
      success: true,
      data: [],
      message: "No search query provided"
    });
  }
  
  const response = await backendApi.get(req, `/api/v1/faculty/search?query=${encodeURIComponent(query)}`);
  
  // Ensure consistent response format
  return NextResponse.json({
    success: true,
    data: response.data?.data || response.data || [],
    message: "Search completed successfully"
  });
});