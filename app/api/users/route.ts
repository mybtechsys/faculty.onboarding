import { withApiHandler } from "@/lib/utils/withAPIHandler";
import { axiosGet, axiosPost, axiosDelete } from "@/lib/utils/axiosUtil";
import { NextRequest, NextResponse } from "next/server";

export const GET = withApiHandler(async (req: NextRequest) => {
  try {
    const { data } = await axiosGet("/users");
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    if (error.response?.status === 404) {
      return NextResponse.json(
        { message: "Users endpoint not found. Please check the API URL configuration." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
});

export const POST = withApiHandler(async (req: NextRequest) => {
  try {
    const body = await req.json();
    const { data } = await axiosPost("/users", body);
    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    if (error.response?.status === 404) {
      return NextResponse.json(
        { message: "Users endpoint not found. Please check the API URL configuration." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
});

export const DELETE = withApiHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ message: "User id is required" }, { status: 400 });
  }
  try {
    await axiosDelete(`/users/${id}`);
    return NextResponse.json({ message: "User deleted successfully" }, { status: 200 });
  } catch (error: any) {
    if (error.response?.status === 404) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
});
