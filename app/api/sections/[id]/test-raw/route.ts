import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../../utils/backend-client";

/**
 * Test endpoint to see raw section data from backend
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const sectionId = params.id;

  try {
    const response = await backendApi.get(
      req,
      `/api/v1/sections/${sectionId}`
    );

    // Return the raw data exactly as received
    return NextResponse.json({
      success: true,
      raw_data: response.data,
      keys: Object.keys(response.data || {}),
      creator_fields: {
        createdById: response.data?.createdById,
        created_by_id: response.data?.created_by_id,
        createdBy: response.data?.createdBy,
        created_by: response.data?.created_by,
      }
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
      status: error.response?.status
    }, { status: error.response?.status || 500 });
  }
}