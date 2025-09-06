import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  try {
    // Try to fetch active curriculums first
    try {
      const { data } = await backendApi.get(
        req,
        "/api/v1/curriculum/by-status/ACTIVE"
      );
      console.log("Curriculum by-status response:", data);

      // Handle direct array response (by-status endpoint returns array)
      if (data && Array.isArray(data)) {
        const options = data.map((curriculum: any) => ({
          id: curriculum.id,
          name: curriculum.name || `${curriculum.program?.name}`,
          programName: curriculum.program?.name,
          programShortName: curriculum.program?.shortName,
          instituteId: curriculum.program?.institute?.id,
          instituteShortName: curriculum.program?.institute?.shortName,
          instituteName: curriculum.program?.institute?.name,
          effectivity: curriculum.effectivity,
        }));
        return NextResponse.json({ data: options }, { status: 200 });
      }
    } catch (byStatusError) {
      console.log("by-status endpoint failed, trying paginated endpoint");
    }

    // Fallback to paginated endpoint
    const { data } = await backendApi.get(
      req,
      "/api/v1/curriculum?size=1000&status=ACTIVE"
    );
    console.log("Curriculum paginated response:", data);

    let options = [];

    // Handle paginated response with content array
    if (data?.content && Array.isArray(data.content)) {
      options = data.content.map((curriculum: any) => ({
        id: curriculum.id,
        name: curriculum.name || `${curriculum.program?.name}`,
        programName: curriculum.program?.name,
        programShortName: curriculum.program?.shortName,
        instituteId: curriculum.program?.institute?.id,
        instituteShortName: curriculum.program?.institute?.shortName,
        instituteName: curriculum.program?.institute?.name,
        effectivity: curriculum.effectivity,
      }));
    }
    // Handle data wrapper
    else if (data?.data?.content && Array.isArray(data.data.content)) {
      options = data.data.content.map((curriculum: any) => ({
        id: curriculum.id,
        name: curriculum.name || `${curriculum.program?.name}`,
        programName: curriculum.program?.name,
        programShortName: curriculum.program?.shortName,
        instituteId: curriculum.program?.institute?.id,
        instituteShortName: curriculum.program?.institute?.shortName,
        instituteName: curriculum.program?.institute?.name,
        effectivity: curriculum.effectivity,
      }));
    }
    // Handle direct data array
    else if (data?.data && Array.isArray(data.data)) {
      options = data.data.map((curriculum: any) => ({
        id: curriculum.id,
        name: curriculum.name || `${curriculum.program?.name}`,
        programName: curriculum.program?.name,
        programShortName: curriculum.program?.shortName,
        instituteId: curriculum.program?.institute?.id,
        instituteShortName: curriculum.program?.institute?.shortName,
        instituteName: curriculum.program?.institute?.name,
        effectivity: curriculum.effectivity,
      }));
    }

    console.log("Returning curriculum options:", options.length);
    return NextResponse.json({ data: options }, { status: 200 });
  } catch (error) {
    console.error("Error fetching curriculum options:", error);
    // Return empty array on error to prevent breaking the UI
    return NextResponse.json({ data: [] }, { status: 200 });
  }
});
