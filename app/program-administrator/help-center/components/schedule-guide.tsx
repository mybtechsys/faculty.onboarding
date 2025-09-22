"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  ChevronRight,
  Clock,
  Users,
  Plus,
  Edit,
  Trash2,
  Download,
  Search,
  Filter,
  CheckCircle,
  AlertTriangle,
  Info,
  Copy,
  Eye
} from "lucide-react";

export function ScheduleGuide() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Complete Guide to Schedule Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">1</span>
              Understanding the Schedule Page
            </h3>

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                The schedule page is your central hub for managing all faculty schedules, training sessions, and orientation programs.
              </AlertDescription>
            </Alert>

            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <p className="font-medium">When you first open the Schedule page, you'll see:</p>
              <ul className="space-y-2 ml-4">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <strong>Schedule Table:</strong> A list of all existing schedules with columns for Title, Type, Status, Faculty Assigned, and Actions
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <strong>Search Bar:</strong> Located at the top - type any part of a schedule name to find it instantly
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <strong>Filter Options:</strong> Click the filter button to sort by status (Active, Draft, Completed)
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <strong>Add Schedule Button:</strong> Blue button in the top right corner with a plus icon
                  </div>
                </li>
              </ul>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">2</span>
              Creating a New Schedule - Step by Step
            </h3>

            <div className="space-y-4">
              <div className="border-l-4 border-blue-500 pl-4 space-y-3">
                <div className="space-y-2">
                  <p className="font-semibold">Step 1: Click "Add Schedule"</p>
                  <div className="bg-blue-50 p-3 rounded text-sm">
                    Look for the blue button with a <Plus className="h-4 w-4 inline" /> icon in the top right corner of the page
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold">Step 2: Fill in Basic Information</p>
                  <div className="bg-gray-50 p-3 rounded space-y-2">
                    <p className="text-sm font-medium">You'll see a form with these fields:</p>
                    <ul className="text-sm space-y-1 ml-4">
                      <li>• <strong>Title:</strong> Give your schedule a clear name (e.g., "New Faculty Orientation - March 2025")</li>
                      <li>• <strong>Type:</strong> Select from dropdown - Orientation, Training, Workshop, or Seminar</li>
                      <li>• <strong>Description:</strong> Add details about what this schedule covers</li>
                      <li>• <strong>Start Date:</strong> Click the calendar icon to select when it begins</li>
                      <li>• <strong>End Date:</strong> Click the calendar icon to select when it ends</li>
                      <li>• <strong>Time:</strong> Set the daily time (e.g., 9:00 AM - 5:00 PM)</li>
                      <li>• <strong>Location:</strong> Enter room number or "Virtual" for online sessions</li>
                    </ul>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold">Step 3: Save the Schedule</p>
                  <div className="bg-green-50 p-3 rounded text-sm">
                    Click the <strong>"Create Schedule"</strong> button. You'll see a green success message at the top of your screen.
                  </div>
                </div>
              </div>

              <Alert className="border-yellow-200 bg-yellow-50">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800">
                  <strong>Important:</strong> Schedules are created as "Draft" by default. You need to assign faculty before activating them.
                </AlertDescription>
              </Alert>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">3</span>
              Assigning Faculty to Schedules
            </h3>

            <div className="space-y-4">
              <Alert className="border-green-200 bg-green-50">
                <Info className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-700">
                  This is the most important step! Faculty won't see schedules unless you assign them.
                </AlertDescription>
              </Alert>

              <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                <div className="space-y-3">
                  <p className="font-semibold text-lg">Method 1: Individual Assignment</p>
                  <ol className="space-y-3 ml-4">
                    <li className="flex items-start gap-3">
                      <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                      <div>
                        <p className="font-medium">Find your schedule in the list</p>
                        <p className="text-sm text-muted-foreground">Use the search bar if needed</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                      <div>
                        <p className="font-medium">Click the "Assign Faculty" button</p>
                        <p className="text-sm text-muted-foreground">It's the button with a <Users className="h-3 w-3 inline" /> icon in the Actions column</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                      <div>
                        <p className="font-medium">Select faculty members</p>
                        <p className="text-sm text-muted-foreground">A popup will show all available faculty. Click the checkbox next to each name you want to assign</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
                      <div>
                        <p className="font-medium">Click "Assign Selected"</p>
                        <p className="text-sm text-muted-foreground">The faculty count will update in the table</p>
                      </div>
                    </li>
                  </ol>
                </div>

                <div className="space-y-3 border-t pt-4">
                  <p className="font-semibold text-lg">Method 2: Bulk Assignment</p>
                  <ol className="space-y-3 ml-4">
                    <li className="flex items-start gap-3">
                      <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                      <div>
                        <p className="font-medium">Use the "Select All" checkbox</p>
                        <p className="text-sm text-muted-foreground">Located at the top of the faculty list in the assignment popup</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                      <div>
                        <p className="font-medium">Or filter by department first</p>
                        <p className="text-sm text-muted-foreground">Use the department dropdown to show only specific department faculty, then select all</p>
                      </div>
                    </li>
                  </ol>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="font-semibold mb-2 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-blue-600" />
                  Time-Saving Tip
                </p>
                <p className="text-sm">
                  You can search for faculty by name, email, or department in the assignment popup.
                  Type "Computer Science" to quickly find all CS faculty!
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">4</span>
              Managing Schedule Status
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Badge variant="secondary">Draft</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <p>Initial status when created</p>
                  <ul className="text-xs space-y-1 text-muted-foreground">
                    <li>• Can be edited freely</li>
                    <li>• Not visible to faculty</li>
                    <li>• No notifications sent</li>
                  </ul>
                  <Button size="sm" className="w-full mt-2" variant="outline">
                    <ChevronRight className="h-4 w-4 mr-1" />
                    Activate
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-green-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Badge className="bg-green-100 text-green-700">Active</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <p>Schedule is live</p>
                  <ul className="text-xs space-y-1 text-muted-foreground">
                    <li>• Visible to assigned faculty</li>
                    <li>• Notifications sent</li>
                    <li>• Limited editing allowed</li>
                  </ul>
                  <Button size="sm" className="w-full mt-2" variant="outline">
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Complete
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-blue-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Badge className="bg-blue-100 text-blue-700">Completed</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <p>Schedule has ended</p>
                  <ul className="text-xs space-y-1 text-muted-foreground">
                    <li>• Read-only status</li>
                    <li>• Archived for records</li>
                    <li>• Can export attendance</li>
                  </ul>
                  <Button size="sm" className="w-full mt-2" variant="outline">
                    <Download className="h-4 w-4 mr-1" />
                    Export
                  </Button>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">5</span>
              Common Tasks Quick Reference
            </h3>

            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <Edit className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">Edit a Schedule</p>
                  <p className="text-sm text-muted-foreground">Click the pencil icon → Make changes → Click "Save Changes"</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <Copy className="h-5 w-5 text-purple-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">Duplicate a Schedule</p>
                  <p className="text-sm text-muted-foreground">Click the copy icon → Edit details → Save as new schedule</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <Eye className="h-5 w-5 text-green-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">View Assigned Faculty</p>
                  <p className="text-sm text-muted-foreground">Click the eye icon or the faculty count number to see full list</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <Trash2 className="h-5 w-5 text-red-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">Delete a Schedule</p>
                  <p className="text-sm text-muted-foreground">Only for Draft schedules → Click trash icon → Confirm deletion</p>
                </div>
              </div>
            </div>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}