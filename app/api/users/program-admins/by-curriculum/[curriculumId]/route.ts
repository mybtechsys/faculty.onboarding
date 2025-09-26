import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

interface RouteParams {
  params: {
    curriculumId: string;
  };
}

// GET program administrators by curriculum ID
export const GET = withAPIHandler(async (req: NextRequest, { params }: RouteParams) => {
  const { curriculumId } = params;
  const { data } = await backendApi.get(req, `/api/v1/users/program-admins/by-curriculum/${curriculumId}`);
  return NextResponse.json(data, { status: 200 });
});