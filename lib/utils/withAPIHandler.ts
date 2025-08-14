import { NextRequest, NextResponse } from "next/server";
import { apiLogger } from "./api-logger";

type ApiHandler = (
  req: NextRequest,
  context?: { params?: Promise<{ [key: string]: string }> }
) => Promise<NextResponse>;

export function withAPIHandler(handler: ApiHandler) {
  return async (
    req: NextRequest,
    context?: { params?: Promise<{ [key: string]: string }> }
  ) => {
    const startTime = Date.now();
    const endpoint = req.nextUrl.pathname;
    
    try {
      // Log incoming request
      await apiLogger.logRequest(req, endpoint);
      
      // Execute the handler
      const response = await handler(req, context);
      
      // Parse response for logging
      const responseClone = response.clone();
      const responseData = await responseClone.json().catch(() => null);
      
      // Log successful response
      await apiLogger.logResponse(req, endpoint, response.status, responseData, startTime);
      
      return response;
    } catch (error: any) {
      // Log error
      await apiLogger.logError(req, endpoint, error, startTime);
      console.error("API Error:", error);

      // Check if it's an error response from backend-client
      if (error.response?.data) {
        const backendError = error.response.data;
        
        // Forward the backend error response with appropriate status
        return NextResponse.json(
          {
            success: false,
            message: backendError.message || error.message || "An error occurred",
            data: backendError.data || null,
            metadata: backendError.metadata || null,
            timestamp: backendError.timestamp || Date.now()
          },
          { status: error.response.status || 500 }
        );
      }

      // Check if it's a custom error with status and data
      if (error.status && error.data) {
        return NextResponse.json(
          {
            success: false,
            message: error.data.message || error.message || "An error occurred",
            data: error.data.data || null,
            metadata: error.data.metadata || null,
            timestamp: error.data.timestamp || Date.now()
          },
          { status: error.status }
        );
      }

      // Handle regular Error instances
      if (error instanceof Error) {
        return NextResponse.json(
          {
            success: false,
            message: error.message,
            data: null,
            metadata: null,
            timestamp: Date.now()
          },
          { status: 500 }
        );
      }

      // Fallback for unknown error types
      return NextResponse.json(
        {
          success: false,
          message: "An unexpected error occurred",
          data: null,
          metadata: null,
          timestamp: Date.now()
        },
        { status: 500 }
      );
    }
  };
}
