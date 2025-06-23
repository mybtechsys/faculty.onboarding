import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

interface Params {
  params: {
    id: string;
  };
}

// PATCH toggle schedule status
export const PATCH = withAPIHandler(async (req: NextRequest, { params }: Params) => {
  const { data } = await backendApi.patch(req, `/api/v1/schedules/${params.id}/toggle-status`);
  return NextResponse.json(data, { status: 200 });
});