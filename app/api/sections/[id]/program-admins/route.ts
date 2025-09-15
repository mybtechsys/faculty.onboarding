import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const { data } = await backendApi.get(req, `/api/v1/sections/${params.id}/program-admins`);
  return NextResponse.json(data, { status: 200 });
});

export const POST = withAPIHandler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const body = await req.json();
  const { data } = await backendApi.post(req, `/api/v1/sections/${params.id}/program-admins`, body);
  return NextResponse.json(data, { status: 200 });
});