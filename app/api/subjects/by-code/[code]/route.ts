import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

// GET subject by code - uses backend /api/v1/subjects/by-code/{code}
export const GET = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { code: string } }
) => {
  const code = params.code;
  console.log("Fetching subject with code:", code);

  // Call the backend endpoint directly
  const { data } = await backendApi.get(req, `/api/v1/subjects/by-code/${code}`);

  return NextResponse.json(data, { status: 200 });
});