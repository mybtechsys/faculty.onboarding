import { NextRequest, NextResponse } from "next/server";
import { getBackendClient } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/app/api/utils/api-handler";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAPIHandler(async () => {
    const backendClient = await getBackendClient();
    const response = await backendClient.get(`/faculty/${params.id}/load`);
    return NextResponse.json(response.data);
  });
}