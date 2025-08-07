import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  const response = await backendApi.get(req, `/api/v1/faculty/${params.id}/load`);
  return NextResponse.json(response.data, { status: 200 });
});