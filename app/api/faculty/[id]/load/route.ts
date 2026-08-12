import { NextRequest, NextResponse } from "next/server";
import { backendApi } from "../../../utils/backend-client";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";

export const GET = withAPIHandler(async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  // Forward the term so the backend scopes the load to one academic year + semester rather than
  // totalling every schedule the faculty has ever had.
  const queryParams = new URLSearchParams();
  const academicYear = req.nextUrl.searchParams.get("academicYear");
  const semester = req.nextUrl.searchParams.get("semester");
  if (academicYear) queryParams.set("academicYear", academicYear);
  if (semester) queryParams.set("semester", semester);
  const queryString = queryParams.toString();

  const response = await backendApi.get(
    req,
    `/api/v1/faculty/${params.id}/load${queryString ? `?${queryString}` : ""}`
  );
  return NextResponse.json(response.data, { status: 200 });
});