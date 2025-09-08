import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(
  async (req: NextRequest, { params }: { params: { id: string } }) => {
    const { data } = await backendApi.get(
      req,
      `/api/v1/curriculum/${params.id}/courses`
    );
    return NextResponse.json(data, { status: 200 });
  }
);