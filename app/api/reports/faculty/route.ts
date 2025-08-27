import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";
import { NextRequest, NextResponse } from "next/server";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const params = new URLSearchParams();
  
  const page = searchParams.get('page');
  const size = searchParams.get('size');
  
  if (page) params.append('page', page);
  if (size) params.append('size', size);
  
  const queryString = params.toString();
  const url = queryString ? `/api/v1/reports/faculty?${queryString}` : '/api/v1/reports/faculty';
  
  const response = await backendApi.get(req, url);
  return NextResponse.json(response.data);
});