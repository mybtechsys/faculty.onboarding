import { NextRequest, NextResponse } from "next/server";
import { createBackendClient } from "@/app/api/utils/backend-client";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;

    // Forward all query parameters to backend
    const params = new URLSearchParams();
    searchParams.forEach((value, key) => {
      params.append(key, value);
    });

    console.log("📥 Sections Export request params:", params.toString());

    // Create backend client with auth
    const backendClient = await createBackendClient(req);

    const response = await backendClient.get(`/api/v1/sections/export?${params.toString()}`, {
      responseType: 'arraybuffer',
      headers: {
        'Accept': 'text/csv',
      },
    });

    console.log("✅ Sections Export response received, size:", response.data.byteLength);

    // Log first 500 chars of response for debugging
    const responseText = Buffer.from(response.data).toString('utf-8');
    console.log("📄 CSV Preview (first 500 chars):", responseText.substring(0, 500));
    console.log("📊 Total lines:", responseText.split('\n').length);

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `sections_export_${timestamp}.csv`;

    // Return the CSV file with proper headers
    return new NextResponse(response.data, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error: any) {
    console.error("❌ Sections Export error:", error);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to export sections data",
        details: error.response?.data || null,
      },
      { status: error.response?.status || 500 }
    );
  }
}
