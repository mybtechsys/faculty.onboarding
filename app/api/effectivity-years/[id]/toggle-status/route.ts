import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const PATCH = withAPIHandler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const response = await backendApi.patch(req, `/api/v1/effectivity-years/${params.id}/toggle-status`);
  return NextResponse.json(response.data, { status: 200 });
});