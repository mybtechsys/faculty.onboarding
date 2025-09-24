import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";

interface Params {
  params: Promise<{
    id: string;
  }>;
}

// PATCH reset forwarded subject status to PENDING
export const PATCH = withAPIHandler(async (req: NextRequest, props: Params) => {
  const params = await props.params;
  const { data } = await backendApi.patch(
    req,
    `/api/v1/forwarded-subjects/${params.id}/reset-status`
  );
  return NextResponse.json(data, { status: 200 });
});