import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const DELETE = withAPIHandler(async (req: NextRequest, { params }: { params: { id: string; adminId: string } }) => {
  const { data } = await backendApi.delete(req, `/api/v1/sections/${params.id}/program-admins/${params.adminId}`);
  return NextResponse.json(data, { status: 200 });
});