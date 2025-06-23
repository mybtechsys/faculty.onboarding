import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../utils/backend-client";
import { buildPaginatedEndpoint } from "../utils/pagination-handler";

// GET /api/programs
export const GET = withAPIHandler(async (req: NextRequest) => {
  const endpoint = buildPaginatedEndpoint('/api/v1/programs', req);
  const { data } = await backendApi.get(req, endpoint);
  return NextResponse.json(data, { status: 200 });
});

// POST /api/programs
export const POST = withAPIHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { data } = await backendApi.post(req, "/api/v1/programs", body);
  return NextResponse.json(data, { status: 201 });
});
