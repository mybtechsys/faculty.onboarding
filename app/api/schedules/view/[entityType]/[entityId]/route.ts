import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "@/app/api/utils/backend-client";

export const GET = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { entityType: string; entityId: string } }
) => {
  const { entityType, entityId } = params;
  const searchParams = req.nextUrl.searchParams;
  
  // Validate entity type
  const validEntityTypes = ['FACULTY', 'ROOM', 'SECTION'];
  const upperEntityType = entityType.toUpperCase();
  
  if (!validEntityTypes.includes(upperEntityType)) {
    return NextResponse.json(
      { error: `Invalid entity type. Must be one of: ${validEntityTypes.join(', ')}` },
      { status: 400 }
    );
  }
  
  // Build URL with optional semester and academicYear parameters
  const url = `/api/v1/schedules/view/${upperEntityType}/${entityId}`;
  const semester = searchParams.get('semester');
  const academicYear = searchParams.get('academicYear');

  const queryParams = new URLSearchParams();
  if (semester) queryParams.set('semester', semester);
  if (academicYear) queryParams.set('academicYear', academicYear);
  const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';

  const response = await backendApi.get(req, `${url}${queryString}`);
  return NextResponse.json(response.data, { status: 200 });
});