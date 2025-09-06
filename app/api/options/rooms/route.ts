import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  // Get query parameters
  const searchParams = req.nextUrl.searchParams;
  const instituteId = searchParams.get("instituteId");
  
  // Build backend URL with filters
  let backendUrl = "/api/v1/rooms?size=1000";
  if (instituteId) {
    backendUrl += `&instituteId=${instituteId}`;
  }
  
  // Fetch rooms with optional institute filter
  const { data } = await backendApi.get(req, backendUrl);
  
  // Transform the response to dropdown format
  let options = [];
  
  // Handle paginated response
  if (data?.data?.content && Array.isArray(data.data.content)) {
    options = data.data.content.map((room: any) => ({
      id: room.id,
      name: room.roomNumber || room.name,
      capacity: room.capacity,
      institutePrimaryShortName: room.institutePrimary?.shortName,
      institutePrimaryName: room.institutePrimary?.name,
      instituteSecondaryShortName: room.instituteSecondary?.shortName,
      instituteSecondaryName: room.instituteSecondary?.name,
    }));
  }
  // Handle direct array response
  else if (data?.data && Array.isArray(data.data)) {
    options = data.data.map((room: any) => ({
      id: room.id,
      name: room.roomNumber || room.name,
      capacity: room.capacity,
      institutePrimaryShortName: room.institutePrimary?.shortName,
      institutePrimaryName: room.institutePrimary?.name,
      instituteSecondaryShortName: room.instituteSecondary?.shortName,
      instituteSecondaryName: room.instituteSecondary?.name,
    }));
  }
  
  return NextResponse.json({ data: options }, { status: 200 });
});