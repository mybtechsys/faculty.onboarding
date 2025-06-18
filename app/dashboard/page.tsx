import Link from "next/link";
import { AlertTriangle, Building, UserCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, Professor! Here&apos;s an overview of your faculty
          portal.
        </p>
      </div>

      {/* Program Statistics */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* BTECH Statistics */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Quick Statistics (BTECH)</CardTitle>
            <CardDescription>
              Overview of BTECH program statistics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Active Sections
                </p>
                <p className="text-2xl font-bold">24</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Enrolled Students
                </p>
                <p className="text-2xl font-bold">342</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Faculty Members
                </p>
                <p className="text-2xl font-bold">18</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Courses
                </p>
                <p className="text-2xl font-bold">36</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* IE Statistics */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Quick Statistics (IE)</CardTitle>
            <CardDescription>Overview of IE program statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Active Sections
                </p>
                <p className="text-2xl font-bold">18</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Enrolled Students
                </p>
                <p className="text-2xl font-bold">256</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Faculty Members
                </p>
                <p className="text-2xl font-bold">14</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Courses
                </p>
                <p className="text-2xl font-bold">28</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Academic Partners */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Active Academic Partners</CardTitle>
          <CardDescription>
            Current partnerships and collaborations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-4 rounded-lg border p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded bg-primary/10">
                <Building className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Tech Industries Inc.</p>
                <p className="text-sm text-muted-foreground">
                  5 joint programs
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-lg border p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded bg-primary/10">
                <Building className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Global Engineering Ltd.</p>
                <p className="text-sm text-muted-foreground">
                  3 joint programs
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-lg border p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded bg-primary/10">
                <Building className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Innovation Partners</p>
                <p className="text-sm text-muted-foreground">
                  2 joint programs
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section Issues */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              No Encoded Courses
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">
              Active sections missing course data
            </p>
            <Button variant="link" size="sm" className="mt-2 px-0" asChild>
              <Link href="/dashboard/sections">View Sections</Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              No Encoded Schedules
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">
              Active sections without schedules
            </p>
            <Button variant="link" size="sm" className="mt-2 px-0" asChild>
              <Link href="/dashboard/schedule">View Schedule</Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              No Encoded Faculty
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">
              Active sections without assigned faculty
            </p>
            <Button variant="link" size="sm" className="mt-2 px-0" asChild>
              <Link href="/dashboard/faculty">View Faculty</Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              No Encoded Rooms
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">7</div>
            <p className="text-xs text-muted-foreground">
              Active sections without assigned rooms
            </p>
            <Button variant="link" size="sm" className="mt-2 px-0" asChild>
              <Link href="/dashboard/rooms">View Rooms</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Schedules Assigned */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Schedules Assigned</CardTitle>
            <CardDescription>Overview of schedule assignments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total Sections</span>
                <span className="text-sm font-medium">42</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Scheduled Sections</span>
                <span className="text-sm font-medium">34</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Unscheduled Sections
                </span>
                <span className="text-sm font-medium">8</span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted">
                <div
                  className="h-2 rounded-full bg-primary"
                  style={{ width: "81%" }}
                ></div>
              </div>
              <div className="text-xs text-muted-foreground">
                81% of sections have been scheduled
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Room Usage */}
        <Card className="bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Room Usage</CardTitle>
              <CardDescription>Under Performance Check Review</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/rooms">View Details</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  High Utilization (&gt;80%)
                </span>
                <span className="text-sm font-medium">8 rooms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Medium Utilization (40-80%)
                </span>
                <span className="text-sm font-medium">12 rooms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Low Utilization (&lt;40%)
                </span>
                <span className="text-sm font-medium">5 rooms</span>
              </div>
              <div className="flex gap-1">
                <div className="h-2 flex-1 rounded-l-full bg-green-500"></div>
                <div className="h-2 flex-1 bg-amber-400"></div>
                <div className="h-2 flex-1 rounded-r-full bg-red-500"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Faculty Loading */}
      <Card className="bg-white">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Faculty Loading</CardTitle>
            <CardDescription>Under Performance Check Review</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/faculty">View Details</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-lg border p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-5 w-5 text-green-500" />
                    <span className="font-medium">Optimal Load</span>
                  </div>
                  <span className="font-bold">12</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Faculty with 12-15 units
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    <span className="font-medium">Underloaded</span>
                  </div>
                  <span className="font-bold">7</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Faculty with &lt;12 units
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    <span className="font-medium">Overloaded</span>
                  </div>
                  <span className="font-bold">5</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Faculty with &gt;15 units
                </p>
              </div>
            </div>
            <Button variant="link" className="px-0" asChild>
              <Link href="/dashboard/faculty">
                View Faculty Workload Report
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
