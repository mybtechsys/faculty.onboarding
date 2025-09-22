import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const params = new URLSearchParams();

  // Add pagination params
  if (searchParams.get("page")) params.append("page", searchParams.get("page")!);
  if (searchParams.get("size")) params.append("size", searchParams.get("size")!);
  if (searchParams.get("sort")) params.append("sort", searchParams.get("sort")!);

  const response = await backendApi.get(req, `/api/v1/forwarded-subjects/all?${params.toString()}`);
  return NextResponse.json(response.data);
});