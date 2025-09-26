import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  // Fetch all faculty members without pagination for dropdown options
  const { data } = await backendApi.get(req, "/api/v1/faculty?size=1000");
  
  // Transform the response to dropdown format
  let options = [];
  
  // Handle paginated response
  if (data?.data?.content && Array.isArray(data.data.content)) {
    options = data.data.content.map((faculty: any) => ({
      id: faculty.id,
      name: faculty.name || 'Unknown Faculty',
      accountType: faculty.type || faculty.designation || faculty.accountType,
      currentLoadUnits: faculty.currentLoadUnits || 0,
      maxRegularUnits: faculty.maxRegularUnits || (faculty.type === 'PART_TIME' ? 12 : 24),
      isOverloaded: faculty.isOverloaded || false,
      overloadUnits: faculty.overloadUnits || 0
    }));
  }
  // Handle direct array response
  else if (data?.data && Array.isArray(data.data)) {
    options = data.data.map((faculty: any) => ({
      id: faculty.id,
      name: faculty.name || 'Unknown Faculty',
      accountType: faculty.type || faculty.designation || faculty.accountType,
      currentLoadUnits: faculty.currentLoadUnits || 0,
      maxRegularUnits: faculty.maxRegularUnits || (faculty.type === 'PART_TIME' ? 12 : 24),
      isOverloaded: faculty.isOverloaded || false,
      overloadUnits: faculty.overloadUnits || 0
    }));
  }
  
  return NextResponse.json({ data: options }, { status: 200 });
});