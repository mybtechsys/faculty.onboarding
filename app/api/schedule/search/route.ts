import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const searchParams = req.nextUrl.searchParams;
  const query = searchParams.get("query");
  
  if (!query) {
    return NextResponse.json(
      { error: "Search query is required" },
      { status: 400 }
    );
  }

  const queryString = `?query=${encodeURIComponent(query)}`;
  const { data } = await backendApi.get(
    req,
    `/api/v1/schedules/search${queryString}`
  );
  
  return NextResponse.json(data, { status: 200 });
});