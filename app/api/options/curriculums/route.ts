import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  try {
    const url = new URL(req.url);
    const instituteId = url.searchParams.get('instituteId');
    console.log("Curriculum options API called with instituteId:", instituteId);
    
    // Try to fetch active curriculums first
    try {
      console.log("Trying by-status endpoint...");
      const { data } = await backendApi.get(
        req,
        "/api/v1/curriculum/by-status/ACTIVE"
      );
      console.log("Curriculum by-status response:", JSON.stringify(data).substring(0, 200));

      // Handle direct array response (by-status endpoint returns array)
      if (data && Array.isArray(data)) {
        let options = data.map((curriculum: any) => ({
          id: curriculum.id,
          name: curriculum.name || curriculum.program?.name || 'Unknown Curriculum',
          programName: curriculum.program?.name,
          programShortName: curriculum.program?.shortName,
          instituteId: curriculum.program?.institute?.id,
          instituteShortName: curriculum.program?.institute?.shortName,
          instituteName: curriculum.program?.institute?.name,
          effectivity: curriculum.effectivity,
          // Include the full program and institute objects for compatibility
          program: curriculum.program,
          institute: curriculum.program?.institute
        }));
        
        // Filter by institute if provided (for Program Administrators)
        if (instituteId) {
          options = options.filter((curriculum: any) => curriculum.instituteId === instituteId);
        }
        
        return NextResponse.json({ data: options }, { status: 200 });
      }
    } catch (byStatusError) {
      console.log("by-status endpoint failed, trying paginated endpoint");
    }

    // Fallback to paginated endpoint
    console.log("Trying paginated endpoint...");
    const response = await backendApi.get(
      req,
      "/api/v1/curriculum?size=1000&status=ACTIVE"
    );
    console.log("Full curriculum API response:", JSON.stringify(response).substring(0, 500));
    const { data } = response;
    console.log("Extracted data from response:", JSON.stringify(data).substring(0, 200));

    let options = [];

    // Handle paginated response with content array
    if (data?.content && Array.isArray(data.content)) {
      options = data.content.map((curriculum: any) => ({
        id: curriculum.id,
        name: curriculum.name || curriculum.program?.name || 'Unknown Curriculum',
        programName: curriculum.program?.name,
        programShortName: curriculum.program?.shortName,
        instituteId: curriculum.program?.institute?.id,
        instituteShortName: curriculum.program?.institute?.shortName,
        instituteName: curriculum.program?.institute?.name,
        effectivity: curriculum.effectivity,
        // Include the full program and institute objects for compatibility
        program: curriculum.program,
        institute: curriculum.program?.institute
      }));
    }
    // Handle data wrapper
    else if (data?.data?.content && Array.isArray(data.data.content)) {
      options = data.data.content.map((curriculum: any) => ({
        id: curriculum.id,
        name: curriculum.name || curriculum.program?.name || 'Unknown Curriculum',
        programName: curriculum.program?.name,
        programShortName: curriculum.program?.shortName,
        instituteId: curriculum.program?.institute?.id,
        instituteShortName: curriculum.program?.institute?.shortName,
        instituteName: curriculum.program?.institute?.name,
        effectivity: curriculum.effectivity,
        // Include the full program and institute objects for compatibility
        program: curriculum.program,
        institute: curriculum.program?.institute
      }));
    }
    // Handle direct data array
    else if (data?.data && Array.isArray(data.data)) {
      options = data.data.map((curriculum: any) => ({
        id: curriculum.id,
        name: curriculum.name || curriculum.program?.name || 'Unknown Curriculum',
        programName: curriculum.program?.name,
        programShortName: curriculum.program?.shortName,
        instituteId: curriculum.program?.institute?.id,
        instituteShortName: curriculum.program?.institute?.shortName,
        instituteName: curriculum.program?.institute?.name,
        effectivity: curriculum.effectivity,
        // Include the full program and institute objects for compatibility
        program: curriculum.program,
        institute: curriculum.program?.institute
      }));
    }

    // Filter by institute if provided (for Program Administrators)
    if (instituteId) {
      options = options.filter((curriculum: any) => curriculum.instituteId === instituteId);
    }

    console.log("Returning curriculum options:", options.length, instituteId ? `(filtered by institute: ${instituteId})` : '(no filter)');
    return NextResponse.json({ data: options }, { status: 200 });
  } catch (error) {
    console.error("Error fetching curriculum options:", error);
    // Return empty array on error to prevent breaking the UI
    return NextResponse.json({ data: [] }, { status: 200 });
  }
});
