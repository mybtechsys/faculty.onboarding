"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Plus,
  Edit,
  Trash2,
  UserPlus,
  Search,
  Filter,
  CheckCircle,
  AlertTriangle,
  Info,
  Eye,
  Clock,
  ChevronRight,
  ClipboardList,
  Settings
} from "lucide-react";

export function SectionsGuide() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Complete Guide to Section Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">

          {/* Introduction */}
          <section className="space-y-4">
            <Alert className="border-green-200 bg-green-50">
              <Info className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700">
                As a Program Administrator, you manage sections within your program. Each section represents a course offering with assigned faculty and schedules.
              </AlertDescription>
            </Alert>
          </section>

          {/* Understanding Sections */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">1</span>
              What is a Section?
            </h3>

            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <p className="font-medium">A section includes:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white p-3 rounded border">
                  <p className="font-medium text-sm mb-1">Section Code</p>
                  <p className="text-xs text-muted-foreground">Unique identifier like "CS101-A" or "MATH200-B"</p>
                </div>
                <div className="bg-white p-3 rounded border">
                  <p className="font-medium text-sm mb-1">Course Name</p>
                  <p className="text-xs text-muted-foreground">The course this section belongs to</p>
                </div>
                <div className="bg-white p-3 rounded border">
                  <p className="font-medium text-sm mb-1">Faculty Assignment</p>
                  <p className="text-xs text-muted-foreground">Instructor responsible for teaching</p>
                </div>
                <div className="bg-white p-3 rounded border">
                  <p className="font-medium text-sm mb-1">Schedule</p>
                  <p className="text-xs text-muted-foreground">Days and times when section meets</p>
                </div>
              </div>
            </div>
          </section>

          {/* Creating a New Section */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">2</span>
              Creating a New Section - Step by Step
            </h3>

            <div className="space-y-4">
              <div className="border-l-4 border-blue-500 pl-4 space-y-3">
                <div className="space-y-2">
                  <p className="font-semibold">Step 1: Navigate to Sections Page</p>
                  <div className="bg-blue-50 p-3 rounded text-sm">
                    Click "Sections" in the left sidebar menu
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold">Step 2: Click "Add Section"</p>
                  <div className="bg-blue-50 p-3 rounded text-sm">
                    Look for the blue button with a <Plus className="h-4 w-4 inline" /> icon in the top right corner
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold">Step 3: Fill in Section Details</p>
                  <div className="bg-gray-50 p-3 rounded space-y-2">
                    <p className="text-sm font-medium">Complete these fields:</p>
                    <ul className="text-sm space-y-1 ml-4">
                      <li>• <strong>Section Code:</strong> Enter unique code (e.g., "CS101-A")</li>
                      <li>• <strong>Course:</strong> Select from dropdown list of available courses</li>
                      <li>• <strong>Semester:</strong> Choose current or upcoming semester</li>
                      <li>• <strong>Capacity:</strong> Maximum number of students (e.g., 30)</li>
                      <li>• <strong>Room:</strong> Classroom location (e.g., "Building A, Room 201")</li>
                      <li>• <strong>Notes:</strong> Any special instructions or requirements</li>
                    </ul>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold">Step 4: Save the Section</p>
                  <div className="bg-green-50 p-3 rounded text-sm">
                    Click <strong>"Create Section"</strong> button. You'll see a success message.
                  </div>
                </div>
              </div>

              <Alert className="border-yellow-200 bg-yellow-50">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800">
                  <strong>Important:</strong> Sections are created without faculty assigned. You must assign faculty separately.
                </AlertDescription>
              </Alert>
            </div>
          </section>

          {/* Assigning Faculty to Sections */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">3</span>
              Assigning Faculty to Sections
            </h3>

            <Alert className="border-green-200 bg-green-50">
              <Info className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700">
                Each section needs an assigned instructor. Here's how to assign faculty members.
              </AlertDescription>
            </Alert>

            <div className="bg-gray-50 rounded-lg p-4 space-y-4">
              <div className="space-y-3">
                <p className="font-semibold text-lg">Method 1: Quick Assignment</p>
                <ol className="space-y-3 ml-4">
                  <li className="flex items-start gap-3">
                    <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                    <div>
                      <p className="font-medium">Find your section</p>
                      <p className="text-sm text-muted-foreground">Use search bar to find section by code</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                    <div>
                      <p className="font-medium">Click "Assign Faculty" button</p>
                      <p className="text-sm text-muted-foreground">Button with <UserPlus className="h-3 w-3 inline" /> icon</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                    <div>
                      <p className="font-medium">Select faculty member</p>
                      <p className="text-sm text-muted-foreground">Choose from list of available faculty in your department</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
                    <div>
                      <p className="font-medium">Confirm assignment</p>
                      <p className="text-sm text-muted-foreground">Click "Assign" to save</p>
                    </div>
                  </li>
                </ol>
              </div>

              <div className="space-y-3 border-t pt-4">
                <p className="font-semibold text-lg">Method 2: From Faculty View</p>
                <ol className="space-y-3 ml-4">
                  <li className="flex items-start gap-3">
                    <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                    <div>
                      <p className="font-medium">Click on faculty name</p>
                      <p className="text-sm text-muted-foreground">Opens faculty detail page</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                    <div>
                      <p className="font-medium">View "Current Sections"</p>
                      <p className="text-sm text-muted-foreground">See all sections assigned to this faculty</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                    <div>
                      <p className="font-medium">Click "Add Section"</p>
                      <p className="text-sm text-muted-foreground">Assign additional sections to this faculty</p>
                    </div>
                  </li>
                </ol>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="font-semibold mb-2 flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-600" />
                Faculty Load Limits
              </p>
              <p className="text-sm">
                Check faculty workload before assigning. Most faculty can handle 3-4 sections per semester.
                The system shows current load next to each faculty name.
              </p>
            </div>
          </section>

          {/* Managing Section Schedules */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">4</span>
              Setting Section Schedules
            </h3>

            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="font-semibold mb-3">Adding Schedule to a Section:</p>
                <ol className="space-y-2 text-sm">
                  <li>1. Click <Edit className="h-3 w-3 inline" /> Edit on the section</li>
                  <li>2. Scroll to "Schedule" section</li>
                  <li>3. Select days (Mon, Tue, Wed, Thu, Fri)</li>
                  <li>4. Set start time (e.g., 9:00 AM)</li>
                  <li>5. Set end time (e.g., 10:30 AM)</li>
                  <li>6. Click "Save Schedule"</li>
                </ol>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border rounded-lg p-3">
                  <p className="font-medium text-sm mb-2">Common Schedule Patterns:</p>
                  <ul className="text-xs space-y-1">
                    <li>• MWF: 50-minute classes</li>
                    <li>• TTH: 75-minute classes</li>
                    <li>• MW: 90-minute classes</li>
                    <li>• Single day: 3-hour blocks</li>
                  </ul>
                </div>
                <div className="bg-white border rounded-lg p-3">
                  <p className="font-medium text-sm mb-2">Time Slots to Avoid:</p>
                  <ul className="text-xs space-y-1">
                    <li>• 12:00-1:00 PM (Lunch)</li>
                    <li>• After 6:00 PM (Unless evening section)</li>
                    <li>• Before 8:00 AM</li>
                    <li>• Friday afternoons</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Section Status Management */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">5</span>
              Understanding Section Status
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-yellow-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Badge variant="outline" className="border-yellow-500 text-yellow-700">Planning</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <p>Section being prepared</p>
                  <ul className="text-xs space-y-1 text-muted-foreground">
                    <li>• Not visible to students</li>
                    <li>• Can be edited freely</li>
                    <li>• No faculty notifications</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-green-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Badge className="bg-green-100 text-green-700">Active</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <p>Section is running</p>
                  <ul className="text-xs space-y-1 text-muted-foreground">
                    <li>• Visible to students</li>
                    <li>• Faculty can access</li>
                    <li>• Schedule is fixed</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Badge variant="secondary">Completed</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <p>Section has ended</p>
                  <ul className="text-xs space-y-1 text-muted-foreground">
                    <li>• Read-only status</li>
                    <li>• Grades finalized</li>
                    <li>• Archived for records</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Common Tasks */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">6</span>
              Quick Actions Reference
            </h3>

            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <Eye className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">View Section Details</p>
                  <p className="text-sm text-muted-foreground">Click section code to see full information</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <Edit className="h-5 w-5 text-green-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">Edit Section</p>
                  <p className="text-sm text-muted-foreground">Click pencil icon → Make changes → Save</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <Users className="h-5 w-5 text-purple-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">Change Faculty</p>
                  <p className="text-sm text-muted-foreground">Click faculty name → Select new faculty → Confirm</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <ClipboardList className="h-5 w-5 text-orange-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">Export Section List</p>
                  <p className="text-sm text-muted-foreground">Click Export button → Choose Excel format → Download</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <Trash2 className="h-5 w-5 text-red-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">Cancel Section</p>
                  <p className="text-sm text-muted-foreground">Only for Planning status → Click Delete → Confirm</p>
                </div>
              </div>
            </div>
          </section>

          {/* Tips Section */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">7</span>
              Pro Tips for Program Administrators
            </h3>

            <div className="space-y-3">
              <Alert className="border-blue-200 bg-blue-50">
                <Info className="h-4 w-4 text-blue-600" />
                <AlertDescription>
                  <strong>Tip 1:</strong> Create all sections for the semester at once, then assign faculty. This helps you balance workloads better.
                </AlertDescription>
              </Alert>

              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription>
                  <strong>Tip 2:</strong> Use the duplicate feature for sections that repeat each semester. Just update the semester and you're done!
                </AlertDescription>
              </Alert>

              <Alert className="border-purple-200 bg-purple-50">
                <Settings className="h-4 w-4 text-purple-600" />
                <AlertDescription>
                  <strong>Tip 3:</strong> Check room availability before finalizing schedules to avoid conflicts.
                </AlertDescription>
              </Alert>

              <Alert className="border-orange-200 bg-orange-50">
                <Clock className="h-4 w-4 text-orange-600" />
                <AlertDescription>
                  <strong>Tip 4:</strong> Set up next semester's sections early. Faculty appreciate knowing their schedules in advance.
                </AlertDescription>
              </Alert>
            </div>
          </section>

        </CardContent>
      </Card>
    </div>
  );
}