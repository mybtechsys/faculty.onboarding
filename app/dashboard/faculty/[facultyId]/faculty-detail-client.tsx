"use client";

import { useFacultyById } from "../hooks/use-faculty";
import { FacultyScheduleSection } from "./components/faculty-schedule-section";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  User,
  Mail,
  Building,
  Phone,
  Calendar,
  Award,
  FileQuestion,
  Home,
  ArrowLeft,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { notFound } from "next/navigation";

interface FacultyDetailClientProps {
  facultyId: string;
}

export default function FacultyDetailClient({
  facultyId,
}: FacultyDetailClientProps) {
  const {
    data: faculty,
    isLoading: facultyLoading,
    error: facultyError,
  } = useFacultyById(facultyId);

  // Show loading state
  if (facultyLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  // Show error state
  if (facultyError) {
    // Check if it's a 404 error
    const is404 =
      facultyError.message?.includes("404") ||
      facultyError.response?.status === 404;

    if (is404) {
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
                <h1 className="text-3xl font-bold tracking-tighter">
                  Faculty Not Found
                </h1>
                <p className="text-muted-foreground max-w-[400px] mx-auto">
                  The faculty member you're looking for doesn't exist or may
                  have been removed from the system.
                </p>
              </div>

              <div className="flex gap-4">
                <Button variant="outline" asChild>
                  <Link href="/dashboard/faculty">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Faculty
                  </Link>
                </Button>

                <Button asChild>
                  <Link href="/dashboard">
                    <Home className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                </Button>
              </div>
            </div>
          </Card>
        </div>
      );
    }

    // Other errors
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load faculty information. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (!faculty) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Faculty Information Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-semibold">{faculty.name}</CardTitle>
              {faculty.designation && (
                <CardDescription className="mt-1">
                  {faculty.designation}
                  {faculty.department && ` • ${faculty.department}`}
                </CardDescription>
              )}
            </div>
            <Badge variant={faculty.status === "ACTIVE" ? "success" : "destructive"}>
              {faculty.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-2 text-sm">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span>{faculty.email}</span>
            </div>
            
            {faculty.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{faculty.phone}</span>
              </div>
            )}
            
            {faculty.type && (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>{faculty.type === "FULL_TIME" ? "Full Time" : "Part Time"}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Schedule Section */}
      <FacultyScheduleSection
        facultyId={facultyId}
        facultyName={faculty.name}
        department={faculty.department}
        facultyData={faculty}
      />
    </div>
  );
}
