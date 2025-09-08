import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(
  async (req: NextRequest, { params }: { params: { curriculumId: string } }) => {
    const { data } = await backendApi.get(
      req,
      `/api/v1/subjects/by-curriculum/${params.curriculumId}`
    );
    return NextResponse.json(data, { status: 200 });
  }
);