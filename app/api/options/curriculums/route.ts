import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  // Fetch all curriculums without pagination for dropdown options
  const { data } = await backendApi.get(req, "/api/v1/curriculum?size=1000");
  
  // Transform the response to dropdown format
  let options = [];
  
  // Handle paginated response
  if (data?.data?.content && Array.isArray(data.data.content)) {
    options = data.data.content.map((curriculum: any) => ({
      id: curriculum.id,
      name: curriculum.name || `${curriculum.program?.name} - ${curriculum.effectivity}`,
      programName: curriculum.program?.name,
      programShortName: curriculum.program?.shortName,
      instituteShortName: curriculum.program?.institute?.shortName,
      instituteName: curriculum.program?.institute?.name,
      effectivity: curriculum.effectivity
    }));
  }
  // Handle direct array response
  else if (data?.data && Array.isArray(data.data)) {
    options = data.data.map((curriculum: any) => ({
      id: curriculum.id,
      name: curriculum.name || `${curriculum.program?.name} - ${curriculum.effectivity}`,
      programName: curriculum.program?.name,
      programShortName: curriculum.program?.shortName,
      instituteShortName: curriculum.program?.institute?.shortName,
      instituteName: curriculum.program?.institute?.name,
      effectivity: curriculum.effectivity
    }));
  }
  
  return NextResponse.json({ data: options }, { status: 200 });
});