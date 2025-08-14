import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

interface LogEntry {
  timestamp: string;
  type: "REQUEST" | "RESPONSE" | "ERROR";
  method: string;
  url: string;
  path: string;
  query?: string;
  headers: Record<string, string>;
  jwt?: string;
  body?: any;
  status?: number;
  duration?: number;
  error?: string;
}

// Color codes for console output
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
};

export class APILogger {
  private static instance: APILogger;
  private logs: LogEntry[] = [];

  private constructor() {}

  public static getInstance(): APILogger {
    if (!APILogger.instance) {
      APILogger.instance = new APILogger();
    }
    return APILogger.instance;
  }

  async logRequest(req: NextRequest, endpoint: string) {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access-token")?.value;
    const authHeader = req.headers.get("authorization");
    
    const jwt = accessToken ? `Cookie: ${this.maskToken(accessToken)}` : 
                authHeader ? `Header: ${this.maskToken(authHeader)}` : 
                "Not Present";

    let body = null;
    try {
      const clonedRequest = req.clone();
      if (req.method !== "GET" && req.method !== "HEAD") {
        body = await clonedRequest.json().catch(() => null);
      }
    } catch (e) {
      // Ignore body parsing errors
    }

    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      type: "REQUEST",
      method: req.method,
      url: req.url,
      path: endpoint,
      query: req.nextUrl.search,
      headers: {
        "content-type": req.headers.get("content-type") || "",
        "authorization": authHeader ? "Bearer ..." : "none",
      },
      jwt,
      body: body ? this.truncateBody(body) : undefined,
    };

    this.printLog(logEntry);
    this.logs.push(logEntry);
  }

  async logResponse(
    req: NextRequest,
    endpoint: string,
    status: number,
    response: any,
    startTime: number
  ) {
    const duration = Date.now() - startTime;
    
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      type: "RESPONSE",
      method: req.method,
      url: req.url,
      path: endpoint,
      headers: {},
      status,
      duration,
      body: this.truncateBody(response),
    };

    this.printLog(logEntry);
    this.logs.push(logEntry);
  }

  async logError(
    req: NextRequest,
    endpoint: string,
    error: any,
    startTime: number
  ) {
    const duration = Date.now() - startTime;
    
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      type: "ERROR",
      method: req.method,
      url: req.url,
      path: endpoint,
      headers: {},
      status: error.response?.status || 500,
      duration,
      error: error.message || "Unknown error",
      body: error.response?.data,
    };

    this.printLog(logEntry);
    this.logs.push(logEntry);
  }

  private maskToken(token: string): string {
    if (!token) return "none";
    const cleanToken = token.replace("Bearer ", "");
    if (cleanToken.length > 20) {
      return `${cleanToken.substring(0, 10)}...${cleanToken.substring(cleanToken.length - 10)}`;
    }
    return "short-token";
  }

  private truncateBody(body: any): any {
    if (!body) return undefined;
    
    const bodyStr = typeof body === "string" ? body : JSON.stringify(body);
    if (bodyStr.length > 500) {
      return {
        _truncated: true,
        preview: bodyStr.substring(0, 200) + "...",
        size: bodyStr.length,
      };
    }
    return body;
  }

  private printLog(log: LogEntry) {
    const isError = log.type === "ERROR" || (log.status && log.status >= 400);
    const color = isError ? colors.red : log.type === "REQUEST" ? colors.cyan : colors.green;
    const icon = log.type === "REQUEST" ? "→" : log.type === "RESPONSE" ? "←" : "✗";
    
    console.log(
      `${color}${colors.bright}[${log.type}]${colors.reset} ${icon} ` +
      `${colors.yellow}${log.method}${colors.reset} ${log.path}`
    );
    
    if (log.type === "REQUEST") {
      console.log(`  📍 URL: ${log.url}`);
      console.log(`  🔑 JWT: ${log.jwt}`);
      if (log.query) console.log(`  ❓ Query: ${log.query}`);
      if (log.body) console.log(`  📦 Body:`, log.body);
    }
    
    if (log.type === "RESPONSE") {
      const statusColor = log.status! < 400 ? colors.green : colors.red;
      console.log(`  ${statusColor}✅ Status: ${log.status}${colors.reset}`);
      console.log(`  ⏱️  Duration: ${log.duration}ms`);
      if (log.body) console.log(`  📦 Response:`, 
        typeof log.body === "object" && log.body._truncated 
          ? log.body.preview 
          : log.body
      );
    }
    
    if (log.type === "ERROR") {
      console.log(`  ${colors.red}❌ Error: ${log.error}${colors.reset}`);
      console.log(`  ⏱️  Duration: ${log.duration}ms`);
      if (log.body) console.log(`  📦 Error Details:`, log.body);
    }
    
    console.log(""); // Empty line for readability
  }

  public getLogs(): LogEntry[] {
    return this.logs;
  }

  public clearLogs() {
    this.logs = [];
  }

  // Get a summary for copy-paste
  public getSummary(): string {
    const recentLogs = this.logs.slice(-10); // Last 10 entries
    return recentLogs.map(log => {
      const base = `${log.timestamp} | ${log.type} | ${log.method} ${log.path}`;
      if (log.type === "REQUEST") {
        return `${base} | JWT: ${log.jwt} | Body: ${JSON.stringify(log.body)}`;
      }
      if (log.type === "RESPONSE") {
        return `${base} | Status: ${log.status} | Duration: ${log.duration}ms`;
      }
      return `${base} | Error: ${log.error}`;
    }).join("\n");
  }
}

// Export singleton instance
export const apiLogger = APILogger.getInstance();