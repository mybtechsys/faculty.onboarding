"use client";

import Link from "next/link";
import { FileQuestion, Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function DashboardNotFound() {
  return (
    <div className="container max-w-2xl py-10">
      <Card className="p-8">
        <div className="flex flex-col items-center space-y-6 text-center">
          <div className="relative">
            <FileQuestion className="h-20 w-20 text-muted-foreground/50" />
            <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-destructive/10 flex items-center justify-center">
              <span className="text-lg font-bold text-destructive">!</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tighter">Page Not Found</h1>
            <p className="text-muted-foreground max-w-[400px] mx-auto">
              This dashboard page doesn't exist. You may have mistyped the address or the page may have been moved.
            </p>
          </div>

          <div className="flex gap-4">
            <Button variant="outline" onClick={() => window.history.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
            
            <Button asChild>
              <Link href="/dashboard">
                <Home className="mr-2 h-4 w-4" />
                Dashboard Home
              </Link>
            </Button>
          </div>

          <div className="text-xs text-muted-foreground">
            If you believe this is an error, please contact support.
          </div>
        </div>
      </Card>
    </div>
  );
}