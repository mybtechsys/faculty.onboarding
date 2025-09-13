import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const PATCH = withAPIHandler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const { data } = await backendApi.patch(
    req,
    `/api/v1/program-administrator/sections/${params.id}/toggle-status`
  );
  return NextResponse.json(data, { status: 200 });
});