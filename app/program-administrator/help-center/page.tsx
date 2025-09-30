"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Users,
  Clock,
  CheckCircle2,
  Info,
  ClipboardList,
  UserPlus
} from "lucide-react";
import Link from "next/link";
import { SectionsGuide } from "./components/sections-guide";
import { ProgramScheduleGuide } from "./components/program-schedule-guide";

export default function HelpCenterPage() {
  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Program Administrator Help Center</h1>
        <p className="text-muted-foreground text-lg">
          Your complete guide to managing sections and schedules
        </p>
      </div>

      <Alert className="mb-8 border-blue-200 bg-blue-50">
        <Info className="h-5 w-5 text-blue-600" />
        <AlertTitle className="text-blue-900">Welcome Program Administrator!</AlertTitle>
        <AlertDescription className="text-blue-700">
          This guide is specifically designed for Program Administrators to manage sections and schedules effectively.
          Everything is explained step-by-step with simple instructions.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-green-200">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <CardTitle className="text-lg">Section Management</CardTitle>
                <CardDescription>Manage your program sections</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-green-600" />
                Creating new sections
              </li>
              <li className="flex items-center gap-2">
                <Users className="h-4 w-4 text-green-600" />
                Assigning faculty to sections
              </li>
              <li className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-green-600" />
                Managing section details
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                Tracking section status
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-blue-200">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-lg">Schedule Management</CardTitle>
                <CardDescription>Create & assign faculty schedules</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-600" />
                Creating training schedules
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                Setting schedule times
              </li>
              <li className="flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-600" />
                Assigning faculty to schedules
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Tracking attendance
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="sections" className="space-y-4">
        <TabsList className="grid grid-cols-2 w-full">
          <TabsTrigger value="sections">
            <Users className="h-4 w-4 mr-2" />
            Sections
          </TabsTrigger>
          <TabsTrigger value="schedules">
            <Calendar className="h-4 w-4 mr-2" />
            Schedules
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sections">
          <SectionsGuide />
        </TabsContent>

        <TabsContent value="schedules">
          <ProgramScheduleGuide />
        </TabsContent>
      </Tabs>
    </div>
  );
}