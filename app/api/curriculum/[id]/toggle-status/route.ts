import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

// PATCH toggle curriculum status
export const PATCH = withAPIHandler(async (req: NextRequest, context?: { params?: Promise<{ [key: string]: string }> }) => {
  const params = await context?.params;
  const id = params?.id;
  if (!id) throw new Error("ID parameter is required");
  
  const { data } = await backendApi.patch(req, `/api/v1/curriculum/${id}/toggle-status`);
  return NextResponse.json(data, { status: 200 });
});