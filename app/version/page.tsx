"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Server, Globe, Clock, Package, GitBranch, Database } from "lucide-react";
import Link from "next/link";
import { BUILD_VERSION, getVersionString, formatBuildTime } from "@/src/lib/version";

interface ApiVersionInfo {
  version: string;
  buildTime: string;
  environment: string;
  startupTime: string;
  currentTime: string;
  uptime: string;
}

export default function VersionPage() {
  const [apiVersion, setApiVersion] = useState<ApiVersionInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/version")
      .then(res => res.json())
      .then(data => {
        if (data.data) {
          setApiVersion(data.data);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              System Version Information
            </h1>
            <p className="text-muted-foreground mt-2">Build and deployment details</p>
          </div>
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Login
            </Button>
          </Link>
        </div>

        {/* Version Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Frontend Version Card */}
          <Card className="border-blue-200 dark:border-blue-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-blue-600" />
                Frontend Application
              </CardTitle>
              <CardDescription>Next.js Web Application</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Version</span>
                <Badge variant="secondary" className="font-mono">v{BUILD_VERSION.version}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Build Date</span>
                <span className="text-sm font-mono">{formatBuildTime()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Build Number</span>
                <span className="text-sm font-mono">#{BUILD_VERSION.buildTimestamp}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Environment</span>
                <Badge variant={BUILD_VERSION.environment === 'production' ? 'default' : 'outline'}>
                  {BUILD_VERSION.environment}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">API URL</span>
                <span className="text-xs font-mono text-muted-foreground truncate max-w-[200px]">
                  {BUILD_VERSION.apiUrl}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Backend Version Card */}
          <Card className="border-purple-200 dark:border-purple-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5 text-purple-600" />
                Backend API
              </CardTitle>
              <CardDescription>Spring Boot Application</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : apiVersion ? (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Version</span>
                    <Badge variant="secondary" className="font-mono">v{apiVersion.version}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Build Time</span>
                    <span className="text-sm font-mono">
                      {new Date(apiVersion.buildTime).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Environment</span>
                    <Badge variant={apiVersion.environment === 'prod' ? 'default' : 'outline'}>
                      {apiVersion.environment}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Uptime</span>
                    <span className="text-sm font-mono">{apiVersion.uptime}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Started</span>
                    <span className="text-sm font-mono">
                      {new Date(apiVersion.startupTime).toLocaleString()}
                    </span>
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-red-500">
                  API version endpoint not available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* System Information Card */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-green-600" />
              System Information
            </CardTitle>
            <CardDescription>Technology Stack & Dependencies</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  Frontend Stack
                </h4>
                <div className="space-y-2 pl-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Framework</span>
                    <span className="font-mono">Next.js 15.0.3</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">UI Library</span>
                    <span className="font-mono">React 18.3.1</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Styling</span>
                    <span className="font-mono">Tailwind CSS</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Components</span>
                    <span className="font-mono">shadcn/ui</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <Server className="h-4 w-4" />
                  Backend Stack
                </h4>
                <div className="space-y-2 pl-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Framework</span>
                    <span className="font-mono">Spring Boot 3.5.0</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Runtime</span>
                    <span className="font-mono">Java 21</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Database</span>
                    <span className="font-mono">MySQL 8.0</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Authentication</span>
                    <span className="font-mono">JWT</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>© 2025 Faculty Onboarding System. All rights reserved.</p>
          <p className="mt-2">
            Last checked: {new Date().toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}