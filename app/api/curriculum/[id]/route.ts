import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

interface Params {
  params: {
    id: string;
  };
}

// GET single curriculum
export const GET = withAPIHandler(async (req: NextRequest, { params }: Params) => {
  const response = await backendApi.get(req, `/api/v1/curriculum/${params.id}`);
  return NextResponse.json(response.data, { status: 200 });
});

// PUT update curriculum
export const PUT = withAPIHandler(async (req: NextRequest, { params }: Params) => {
  const body = await req.json();
  const { data } = await backendApi.put(req, `/api/v1/curriculum/${params.id}`, body);
  return NextResponse.json(data, { status: 200 });
});

// DELETE curriculum
export const DELETE = withAPIHandler(async (req: NextRequest, { params }: Params) => {
  await backendApi.delete(req, `/api/v1/curriculum/${params.id}`);
  return NextResponse.json({ message: "Curriculum deleted successfully" }, { status: 200 });
});