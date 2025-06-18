import { axiosGet, axiosPost } from "@/lib/utils/axiosUtil";
import { NextRequest, NextResponse } from "next/server";

// This file now uses the Spring Boot API through axios utilities

export async function GET() {
  try {
    const { data } = await axiosGet("/faculty");
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { data } = await axiosPost("/faculty", body);
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
