import { withApiHandler } from "@/lib/utils/withAPIHandler";
import { axiosGet, axiosPost, axiosPut, axiosDelete } from "@/lib/utils/axiosUtil";
import { NextRequest, NextResponse } from "next/server";

// GET all subjects
export const GET = withApiHandler(async (req: NextRequest) => {
  try {
    const { data } = await axiosGet("/api/subjects");
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    if (error.response?.status === 404) {
      return NextResponse.json(
        { message: "Subjects endpoint not found. Please check the API URL configuration." },
        { status: 404 }
      );
    }
    throw error;
  }
});

// Create new subject
export const POST = withApiHandler(async (req: NextRequest) => {
  try {
    const body = await req.json();
    const { data } = await axiosPost("/api/subjects", body);
    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    if (error.response?.status === 404) {
      return NextResponse.json(
        { message: "Subjects endpoint not found. Please check the API URL configuration." },
        { status: 404 }
      );
    }
    throw error;
  }
});

// Update subject
export const PUT = withApiHandler(async (req: NextRequest) => {
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json(
        { message: "Subject ID is required" },
        { status: 400 }
      );
    }
    const { data } = await axiosPut(`/api/subjects/${body.id}`, body);
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    if (error.response?.status === 404) {
      return NextResponse.json(
        { message: "Subjects endpoint not found. Please check the API URL configuration." },
        { status: 404 }
      );
    }
    throw error;
  }
});

// Delete subject
export const DELETE = withApiHandler(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { message: "Subject ID is required" },
        { status: 400 }
      );
    }
    const { data } = await axiosDelete(`/api/subjects/${id}`);
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    if (error.response?.status === 404) {
      return NextResponse.json(
        { message: "Subjects endpoint not found. Please check the API URL configuration." },
        { status: 404 }
      );
    }
    throw error;
  }
});
