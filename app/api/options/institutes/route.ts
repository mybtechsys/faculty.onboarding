import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  // Fetch only ACTIVE institutes without pagination for dropdown options
  const { data } = await backendApi.get(req, "/api/v1/institutes?size=1000&status=ACTIVE");
  
  // Transform the response to dropdown format
  let options = [];
  
  // Handle paginated response
  if (data?.data?.content && Array.isArray(data.data.content)) {
    options = data.data.content.map((institute: any) => ({
      id: institute.id,
      name: institute.name,
      shortName: institute.shortName,
      location: institute.location
    }));
  }
  // Handle direct array response
  else if (data?.data && Array.isArray(data.data)) {
    options = data.data.map((institute: any) => ({
      id: institute.id,
      name: institute.name,
      shortName: institute.shortName,
      location: institute.location
    }));
  }
  
  return NextResponse.json({ data: options }, { status: 200 });
}); 