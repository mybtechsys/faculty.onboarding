import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const instituteId = searchParams.get('instituteId') || '065ebe22-917e-11f0-8a63-bcfce71a1a7f'; // Default to Business & Accountancy

  console.log("🔍 TEST: Fetching Dean for institute:", instituteId);

  try {
    // Test the exact same query we use in getDeanForInstitute
    // NOTE: Backend expects 'institute' not 'institutePrimaryId'
    const response = await backendApi.get(req, `/api/v1/faculty?institute=${instituteId}&designation=DEAN&status=ACTIVE&size=1`);

    console.log("📊 TEST: Backend response:", {
      hasData: !!response.data,
      dataStructure: response.data ? Object.keys(response.data) : [],
      content: response.data?.content,
      totalElements: response.data?.totalElements
    });

    let deanFound = null;
    if (response.data?.content?.[0]) {
      deanFound = response.data.content[0];
    } else if (response.data?.data?.content?.[0]) {
      deanFound = response.data.data.content[0];
    } else if (Array.isArray(response.data) && response.data[0]) {
      deanFound = response.data[0];
    }

    return NextResponse.json({
      instituteId,
      deanFound: deanFound ? {
        id: deanFound.id,
        name: deanFound.name,
        designation: deanFound.designation,
        instituteId: deanFound.institutePrimary?.id || deanFound.institutePrimaryId,
        instituteName: deanFound.institutePrimary?.name
      } : null,
      rawResponse: response.data,
      message: deanFound ? `Dean found: ${deanFound.name}` : "No Dean found"
    });
  } catch (error) {
    console.error("TEST: Error fetching Dean:", error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Unknown error",
      instituteId
    }, { status: 500 });
  }
});