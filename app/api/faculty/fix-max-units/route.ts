import { NextRequest, NextResponse } from "next/server";
import { getBackendClient } from "@/app/api/utils/backend-client";
import { withAPIHandler } from "@/app/api/utils/api-handler";

export async function POST(request: NextRequest) {
  return withAPIHandler(async () => {
    const backendClient = await getBackendClient();
    const response = await backendClient.post("/faculty/fix-max-units");
    return NextResponse.json(response.data);
  });
}