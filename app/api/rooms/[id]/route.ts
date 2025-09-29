import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

interface Params {
  params: Promise<{
    id: string;
  }>;
}

// GET single room
export const GET = withAPIHandler(async (req: NextRequest, props: Params) => {
  const params = await props.params;
  const response = await backendApi.get(req, `/api/v1/rooms/${params.id}`);
  return NextResponse.json(response.data, { status: 200 });
});

// PUT update room
export const PUT = withAPIHandler(async (req: NextRequest, props: Params) => {
  const params = await props.params;
  const body = await req.json();

  // Convert undefined institute IDs to null for proper backend handling
  const requestBody = {
    ...body,
    institutePrimaryId: body.institutePrimaryId === undefined ? null : body.institutePrimaryId,
    instituteSecondaryId: body.instituteSecondaryId === undefined ? null : body.instituteSecondaryId,
  };

  const { data } = await backendApi.put(req, `/api/v1/rooms/${params.id}`, requestBody);
  return NextResponse.json(data, { status: 200 });
});

// DELETE room
export const DELETE = withAPIHandler(async (req: NextRequest, props: Params) => {
  const params = await props.params;
  await backendApi.delete(req, `/api/v1/rooms/${params.id}`);
  return NextResponse.json({ message: "Room deleted successfully" }, { status: 200 });
});