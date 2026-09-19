import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const PATCH = withAPIHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    // The semester must be forwarded: the backend refuses to set a current year without one.
    const semester = req.nextUrl.searchParams.get("semester");
    const query = semester ? `?${new URLSearchParams({ semester })}` : "";
    const response = await backendApi.patch(req, `/api/v1/effectivity-years/${id}/set-current${query}`);
    return NextResponse.json(response.data, { status: 200 });
  }
);
