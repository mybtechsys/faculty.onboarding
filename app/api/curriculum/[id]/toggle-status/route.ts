import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

interface Params {
  params: Promise<{
    id: string;
  }>;
}

// PATCH toggle curriculum status
export const PATCH = withAPIHandler(async (req: NextRequest, props: Params) => {
  const params = await props.params;
  const { data } = await backendApi.patch(req, `/api/v1/curriculum/${params.id}/toggle-status`);
  return NextResponse.json(data, { status: 200 });
});