"use client";

import React from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTopInstitutes } from "../hooks/useDashboard";

export function TopInstitutes() {
  // Use granular top institutes endpoint
  const { data: institutes, isLoading, error } = useTopInstitutes();

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top Institutes</CardTitle>
          <CardDescription>By program and faculty count</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] flex items-center justify-center text-muted-foreground">
            Failed to load institutes
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Institutes</CardTitle>
        <CardDescription>By program and faculty count</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))
            : institutes?.slice(0, 5).map((institute) => (
                <div
                  key={institute.id}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <span className="text-xs font-bold text-primary">
                        {institute.shortName.slice(0, 2)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {institute.shortName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {institute.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4 text-right">
                    <div>
                      <p className="text-sm font-bold">
                        {institute.programCount}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Programs
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-bold">
                        {institute.facultyCount}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Faculty
                      </p>
                    </div>
                  </div>
                </div>
              ))}
        </div>
      </CardContent>
    </Card>
  );
}