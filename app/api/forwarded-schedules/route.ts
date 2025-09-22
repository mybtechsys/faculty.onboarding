import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";
import { buildPaginatedEndpoint } from "../utils/pagination-handler";

// GET forwarded schedules (inbox or sent)
export const GET = withAPIHandler(async (req: NextRequest) => {
  const params = req.nextUrl.searchParams;
  const type = params.get("type");

  const endpoint = type === "sent"
    ? buildPaginatedEndpoint('/api/v1/forwarded-schedules/sent', req)
    : buildPaginatedEndpoint('/api/v1/forwarded-schedules/inbox', req);

  const { data } = await backendApi.get(req, endpoint);
  return NextResponse.json(data, { status: 200 });
});

// POST forward a schedule
export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { data } = await backendApi.post(req, "/api/v1/forwarded-schedules", body);
  return NextResponse.json(data, { status: 201 });
});