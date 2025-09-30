"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Plus,
  Edit,
  Users,
  Clock,
  CheckCircle,
  AlertTriangle,
  Info,
  ChevronRight,
  Eye,
  Copy,
  Bell,
  FileText,
  Download,
  Send
} from "lucide-react";

export function ProgramScheduleGuide() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Schedule Management for Program Administrators</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">

          {/* Introduction */}
          <section className="space-y-4">
            <Alert className="border-blue-200 bg-blue-50">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-700">
                As a Program Administrator, you create and manage training schedules for faculty in your program. This includes orientation, workshops, and professional development sessions.
              </AlertDescription>
            </Alert>
          </section>

          {/* Types of Schedules */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">1</span>
              Types of Schedules You Can Create
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="border-blue-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Users className="h-5 w-5 text-blue-600" />
                    Faculty Orientation
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm">
                  <p className="text-muted-foreground mb-2">For new faculty joining your program</p>
                  <ul className="text-xs space-y-1">
                    <li>• Program overview</li>
                    <li>• Department policies</li>
                    <li>• Teaching expectations</li>
                    <li>• Resource introduction</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-green-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-green-600" />
                    Training Workshop
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm">
                  <p className="text-muted-foreground mb-2">Skill development sessions</p>
                  <ul className="text-xs space-y-1">
                    <li>• Teaching methods</li>
                    <li>• Technology training</li>
                    <li>• Assessment techniques</li>
                    <li>• Research workshops</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-purple-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Clock className="h-5 w-5 text-purple-600" />
                    Department Meeting
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm">
                  <p className="text-muted-foreground mb-2">Regular faculty meetings</p>
                  <ul className="text-xs space-y-1">
                    <li>• Monthly meetings</li>
                    <li>• Planning sessions</li>
                    <li>• Review meetings</li>
                    <li>• Special briefings</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-orange-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="h-5 w-5 text-orange-600" />
                    Professional Development
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm">
                  <p className="text-muted-foreground mb-2">Career growth sessions</p>
                  <ul className="text-xs space-y-1">
                    <li>• Research seminars</li>
                    <li>• Grant writing</li>
                    <li>• Publication workshops</li>
                    <li>• Leadership training</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Creating a Schedule */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">2</span>
              Creating a Schedule - Complete Process
            </h3>

            <div className="space-y-4">
              <div className="border-l-4 border-purple-500 pl-4 space-y-3">
                <div className="space-y-2">
                  <p className="font-semibold">Step 1: Go to Schedules Page</p>
                  <div className="bg-purple-50 p-3 rounded text-sm">
                    Click "Schedules" in the left sidebar menu
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold">Step 2: Click "Create Schedule"</p>
                  <div className="bg-purple-50 p-3 rounded text-sm">
                    Blue button with <Plus className="h-4 w-4 inline" /> icon in top right corner
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold">Step 3: Enter Basic Information</p>
                  <div className="bg-gray-50 p-3 rounded space-y-2">
                    <p className="text-sm font-medium">Fill in these required fields:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      <div className="bg-white p-2 rounded border">
                        <p className="font-medium text-xs">Title</p>
                        <p className="text-xs text-muted-foreground">e.g., "New Faculty Orientation - Spring 2025"</p>
                      </div>
                      <div className="bg-white p-2 rounded border">
                        <p className="font-medium text-xs">Type</p>
                        <p className="text-xs text-muted-foreground">Select: Orientation, Training, Meeting, etc.</p>
                      </div>
                      <div className="bg-white p-2 rounded border">
                        <p className="font-medium text-xs">Start Date</p>
                        <p className="text-xs text-muted-foreground">Click calendar to select date</p>
                      </div>
                      <div className="bg-white p-2 rounded border">
                        <p className="font-medium text-xs">End Date</p>
                        <p className="text-xs text-muted-foreground">Can be same day for single-day events</p>
                      </div>
                      <div className="bg-white p-2 rounded border">
                        <p className="font-medium text-xs">Time</p>
                        <p className="text-xs text-muted-foreground">e.g., "9:00 AM - 12:00 PM"</p>
                      </div>
                      <div className="bg-white p-2 rounded border">
                        <p className="font-medium text-xs">Location</p>
                        <p className="text-xs text-muted-foreground">Room number or "Virtual"</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold">Step 4: Add Description</p>
                  <div className="bg-gray-50 p-3 rounded text-sm">
                    Write what will be covered in this session. Faculty will see this description.
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold">Step 5: Save as Draft</p>
                  <div className="bg-green-50 p-3 rounded text-sm">
                    Click <strong>"Save as Draft"</strong> - You can assign faculty before activating
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Assigning Faculty */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">3</span>
              Assigning Faculty to Your Schedule
            </h3>

            <Alert className="border-green-200 bg-green-50 mb-4">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700">
                You can only assign faculty from your program. The system automatically filters to show only your program's faculty.
              </AlertDescription>
            </Alert>

            <div className="bg-gray-50 rounded-lg p-4 space-y-4">
              <p className="font-semibold">Assignment Methods:</p>

              <div className="space-y-3">
                <div className="bg-white p-3 rounded border">
                  <p className="font-medium text-sm mb-2">Option 1: Assign All Faculty</p>
                  <ol className="text-xs space-y-1 ml-4">
                    <li>1. Click "Assign Faculty" on your schedule</li>
                    <li>2. Click "Select All" checkbox at the top</li>
                    <li>3. Click "Assign Selected" button</li>
                    <li>4. All faculty in your program are now assigned</li>
                  </ol>
                </div>

                <div className="bg-white p-3 rounded border">
                  <p className="font-medium text-sm mb-2">Option 2: Select Specific Faculty</p>
                  <ol className="text-xs space-y-1 ml-4">
                    <li>1. Click "Assign Faculty" on your schedule</li>
                    <li>2. Check boxes next to specific faculty names</li>
                    <li>3. Use search box to find faculty quickly</li>
                    <li>4. Click "Assign Selected" when done</li>
                  </ol>
                </div>

                <div className="bg-white p-3 rounded border">
                  <p className="font-medium text-sm mb-2">Option 3: Assign by Section</p>
                  <ol className="text-xs space-y-1 ml-4">
                    <li>1. Filter by section (e.g., "All CS101 instructors")</li>
                    <li>2. Select filtered results</li>
                    <li>3. Useful for section-specific training</li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="font-semibold mb-2 flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Who Should Attend?
              </p>
              <ul className="text-sm space-y-1">
                <li>• <strong>Orientation:</strong> All new faculty (mandatory)</li>
                <li>• <strong>Training:</strong> Faculty teaching specific courses</li>
                <li>• <strong>Meetings:</strong> All active faculty in program</li>
                <li>• <strong>Workshops:</strong> Optional, based on interest</li>
              </ul>
            </div>
          </section>

          {/* Activating and Notifications */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">4</span>
              Activating Schedule & Sending Notifications
            </h3>

            <div className="space-y-4">
              <Alert className="border-yellow-200 bg-yellow-50">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800">
                  <strong>Important:</strong> Once you activate a schedule, all assigned faculty receive email notifications immediately.
                </AlertDescription>
              </Alert>

              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <p className="font-semibold">To Activate Your Schedule:</p>
                <ol className="space-y-2">
                  <li className="flex items-start gap-3">
                    <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                    <div>
                      <p className="font-medium text-sm">Review Details</p>
                      <p className="text-xs text-muted-foreground">Make sure date, time, location are correct</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                    <div>
                      <p className="font-medium text-sm">Check Faculty List</p>
                      <p className="text-xs text-muted-foreground">Verify all required faculty are assigned</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                    <div>
                      <p className="font-medium text-sm">Click "Activate Schedule"</p>
                      <p className="text-xs text-muted-foreground">Button changes from Draft to Active status</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
                    <div>
                      <p className="font-medium text-sm">Confirm Activation</p>
                      <p className="text-xs text-muted-foreground">Click "Yes" in confirmation dialog</p>
                    </div>
                  </li>
                </ol>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="font-semibold mb-2 flex items-center gap-2">
                  <Bell className="h-5 w-5 text-green-600" />
                  What Happens When You Activate:
                </p>
                <ul className="text-sm space-y-1">
                  <li>✓ Email sent to all assigned faculty immediately</li>
                  <li>✓ Schedule appears on faculty dashboards</li>
                  <li>✓ Calendar invites sent (if enabled)</li>
                  <li>✓ Reminder set for 24 hours before event</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Tracking Attendance */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">5</span>
              Taking Attendance
            </h3>

            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="font-semibold mb-3">During or After the Session:</p>
                <ol className="space-y-3">
                  <li className="flex items-start gap-3">
                    <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                    <div>
                      <p className="font-medium text-sm">Open Your Schedule</p>
                      <p className="text-xs text-muted-foreground">Go to Schedules → Click on your active schedule</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                    <div>
                      <p className="font-medium text-sm">Click "Take Attendance"</p>
                      <p className="text-xs text-muted-foreground">Opens list of all assigned faculty</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                    <div>
                      <p className="font-medium text-sm">Mark Present/Absent</p>
                      <p className="text-xs text-muted-foreground">Check boxes for present faculty</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
                    <div>
                      <p className="font-medium text-sm">Save Attendance</p>
                      <p className="text-xs text-muted-foreground">Click "Save" - can be updated later if needed</p>
                    </div>
                  </li>
                </ol>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border rounded-lg p-3">
                  <p className="font-medium text-sm mb-2">Quick Actions:</p>
                  <ul className="text-xs space-y-1">
                    <li>• "Mark All Present" - One click for everyone</li>
                    <li>• "Clear All" - Reset attendance</li>
                    <li>• "Export List" - Download attendance sheet</li>
                  </ul>
                </div>
                <div className="bg-white border rounded-lg p-3">
                  <p className="font-medium text-sm mb-2">Attendance Notes:</p>
                  <ul className="text-xs space-y-1">
                    <li>• Can add notes for absences</li>
                    <li>• Mark "Excused" for valid reasons</li>
                    <li>• Late arrivals can be noted</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Completing Schedule */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">6</span>
              After the Schedule Ends
            </h3>

            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="font-semibold mb-3">Post-Schedule Tasks:</p>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Mark as Complete</p>
                      <p className="text-xs text-muted-foreground">Changes status to "Completed" - keeps record</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Download className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Export Attendance Report</p>
                      <p className="text-xs text-muted-foreground">Download Excel file with attendance records</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Send className="h-5 w-5 text-purple-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Send Certificates (Optional)</p>
                      <p className="text-xs text-muted-foreground">Generate completion certificates for attendees</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Copy className="h-5 w-5 text-orange-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Duplicate for Next Time</p>
                      <p className="text-xs text-muted-foreground">Use as template for recurring sessions</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Common Scenarios */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">7</span>
              Common Scenarios & Solutions
            </h3>

            <div className="space-y-3">
              <Alert className="border-blue-200 bg-blue-50">
                <Info className="h-4 w-4 text-blue-600" />
                <AlertDescription>
                  <strong>Need to reschedule?</strong> Edit the schedule while in "Draft" or "Active" status. Change date/time and save. Faculty get update notifications automatically.
                </AlertDescription>
              </Alert>

              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription>
                  <strong>Faculty can't attend?</strong> They can mark themselves as "Unable to Attend" with reason. You'll see this in the attendance view.
                </AlertDescription>
              </Alert>

              <Alert className="border-yellow-200 bg-yellow-50">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription>
                  <strong>Forgot to take attendance?</strong> You can update attendance up to 7 days after the schedule date. Go to Completed schedules and edit attendance.
                </AlertDescription>
              </Alert>

              <Alert className="border-purple-200 bg-purple-50">
                <Calendar className="h-4 w-4 text-purple-600" />
                <AlertDescription>
                  <strong>Need recurring schedules?</strong> Create one schedule, then use "Duplicate" button. Change dates for each occurrence. Much faster than creating from scratch!
                </AlertDescription>
              </Alert>
            </div>
          </section>

          {/* Quick Reference */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">8</span>
              Quick Reference Card
            </h3>

            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4">
              <p className="font-semibold mb-3">Schedule Workflow at a Glance:</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">1. Create</Badge>
                <ChevronRight className="h-4 w-4 self-center" />
                <Badge variant="outline">2. Assign Faculty</Badge>
                <ChevronRight className="h-4 w-4 self-center" />
                <Badge variant="outline">3. Activate</Badge>
                <ChevronRight className="h-4 w-4 self-center" />
                <Badge variant="outline">4. Take Attendance</Badge>
                <ChevronRight className="h-4 w-4 self-center" />
                <Badge variant="outline">5. Complete</Badge>
                <ChevronRight className="h-4 w-4 self-center" />
                <Badge variant="outline">6. Export Report</Badge>
              </div>
            </div>
          </section>

        </CardContent>
      </Card>
    </div>
  );
}