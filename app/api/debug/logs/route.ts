import { NextRequest, NextResponse } from "next/server";
import { apiLogger } from "@/lib/utils/api-logger";

// GET endpoint to retrieve logs
export async function GET(req: NextRequest) {
  const logs = apiLogger.getLogs();
  const summary = apiLogger.getSummary();
  
  return NextResponse.json({
    success: true,
    data: {
      logs: logs.slice(-50), // Last 50 logs
      summary,
      totalLogs: logs.length,
    },
  });
}

// DELETE endpoint to clear logs
export async function DELETE(req: NextRequest) {
  apiLogger.clearLogs();
  
  return NextResponse.json({
    success: true,
    message: "Logs cleared successfully",
  });
}