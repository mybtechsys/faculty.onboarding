"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Home,
  Users,
  Calendar,
  FileText,
  Settings,
  LogOut,
  Menu,
  Bell,
  Search,
  ChevronRight,
  Info,
  LayoutDashboard,
  Building,
  GraduationCap,
  BookOpen,
  ClipboardList,
  UserCircle,
  HelpCircle
} from "lucide-react";

export function NavigationGuide() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">System Navigation Guide</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-green-100 text-green-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">1</span>
              First Time Login
            </h3>

            <Alert className="border-green-200 bg-green-50">
              <Info className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700">
                Your login credentials were sent to your email. Check your inbox for "Faculty Onboarding System Access".
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="font-semibold mb-3">Login Steps:</p>
                <ol className="space-y-3">
                  <li className="flex items-start gap-3">
                    <span className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                    <div>
                      <p className="font-medium">Go to Login Page</p>
                      <p className="text-sm text-muted-foreground">Open your browser and go to the system URL</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                    <div>
                      <p className="font-medium">Enter Your Email</p>
                      <p className="text-sm text-muted-foreground">Use your official institute email address</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                    <div>
                      <p className="font-medium">Enter Password</p>
                      <p className="text-sm text-muted-foreground">Use the temporary password from your email</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
                    <div>
                      <p className="font-medium">Change Password (First Login)</p>
                      <p className="text-sm text-muted-foreground">You'll be prompted to set a new password</p>
                    </div>
                  </li>
                </ol>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-green-100 text-green-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">2</span>
              Understanding the Dashboard
            </h3>

            <div className="border rounded-lg overflow-hidden">
              <div className="bg-gray-800 text-white p-2 flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                <span className="text-xs">Faculty Onboarding System</span>
              </div>
              <div className="bg-gray-50 p-4">
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-3 bg-white border rounded p-3">
                    <p className="text-xs font-semibold mb-2 text-blue-600">LEFT SIDEBAR</p>
                    <div className="space-y-1">
                      <div className="bg-blue-50 text-xs p-1 rounded">Dashboard</div>
                      <div className="bg-gray-50 text-xs p-1 rounded">Faculty</div>
                      <div className="bg-gray-50 text-xs p-1 rounded">Schedules</div>
                      <div className="bg-gray-50 text-xs p-1 rounded">Programs</div>
                      <div className="bg-gray-50 text-xs p-1 rounded">Reports</div>
                    </div>
                  </div>
                  <div className="col-span-9">
                    <div className="bg-white border rounded p-3 mb-3">
                      <p className="text-xs font-semibold mb-2 text-green-600">TOP BAR</p>
                      <div className="flex justify-between items-center">
                        <div className="bg-gray-50 text-xs px-2 py-1 rounded">Search...</div>
                        <div className="flex gap-2">
                          <div className="bg-gray-50 text-xs px-2 py-1 rounded">🔔 Notifications</div>
                          <div className="bg-gray-50 text-xs px-2 py-1 rounded">👤 Profile</div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white border rounded p-3">
                      <p className="text-xs font-semibold mb-2 text-purple-600">MAIN CONTENT AREA</p>
                      <div className="bg-gray-50 rounded p-2">
                        <p className="text-xs">Your data, forms, and actions appear here</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-green-100 text-green-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">3</span>
              Main Menu Sections Explained
            </h3>

            <div className="space-y-3">
              <Card className="border-blue-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <LayoutDashboard className="h-5 w-5 text-blue-600" />
                    Dashboard
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2">Your home page with overview and quick actions</p>
                  <div className="bg-blue-50 p-2 rounded space-y-1 text-xs">
                    <p>• See pending tasks and notifications</p>
                    <p>• View statistics and progress charts</p>
                    <p>• Quick links to common actions</p>
                    <p>• Recent activity feed</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-green-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Users className="h-5 w-5 text-green-600" />
                    Faculty Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2">Manage all faculty members</p>
                  <div className="bg-green-50 p-2 rounded space-y-1 text-xs">
                    <p>• Add new faculty members</p>
                    <p>• Edit faculty information</p>
                    <p>• View onboarding status</p>
                    <p>• Assign to schedules</p>
                    <p>• Export faculty data</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-purple-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-purple-600" />
                    Schedule Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2">Create and manage training schedules</p>
                  <div className="bg-purple-50 p-2 rounded space-y-1 text-xs">
                    <p>• Create new schedules</p>
                    <p>• Assign faculty to sessions</p>
                    <p>• Track attendance</p>
                    <p>• Manage schedule status</p>
                    <p>• Send notifications</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-orange-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-orange-600" />
                    Programs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2">Academic programs and departments</p>
                  <div className="bg-orange-50 p-2 rounded space-y-1 text-xs">
                    <p>• View all programs</p>
                    <p>• Add new programs</p>
                    <p>• Manage departments</p>
                    <p>• Assign coordinators</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-red-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="h-5 w-5 text-red-600" />
                    Reports
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2">Generate and export reports</p>
                  <div className="bg-red-50 p-2 rounded space-y-1 text-xs">
                    <p>• Progress reports</p>
                    <p>• Department summaries</p>
                    <p>• Attendance records</p>
                    <p>• Custom reports</p>
                    <p>• Export to Excel/PDF</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-green-100 text-green-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">4</span>
              Quick Actions Guide
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="font-semibold text-sm mb-2">To Search for Anything:</p>
                <div className="space-y-1 text-xs">
                  <p>1. Press <kbd className="px-1 py-0.5 bg-white rounded border">Ctrl</kbd> + <kbd className="px-1 py-0.5 bg-white rounded border">K</kbd> or click search bar</p>
                  <p>2. Type what you're looking for</p>
                  <p>3. Press Enter or click result</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3">
                <p className="font-semibold text-sm mb-2">To Add New Faculty:</p>
                <div className="space-y-1 text-xs">
                  <p>1. Go to Faculty page</p>
                  <p>2. Click "Add Faculty" button</p>
                  <p>3. Fill form and submit</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3">
                <p className="font-semibold text-sm mb-2">To Check Notifications:</p>
                <div className="space-y-1 text-xs">
                  <p>1. Click bell icon <Bell className="h-3 w-3 inline" /> in top bar</p>
                  <p>2. Red dot means new notifications</p>
                  <p>3. Click to mark as read</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3">
                <p className="font-semibold text-sm mb-2">To Export Data:</p>
                <div className="space-y-1 text-xs">
                  <p>1. Navigate to desired page</p>
                  <p>2. Click Export button</p>
                  <p>3. Choose format (Excel/CSV)</p>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-green-100 text-green-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">5</span>
              Profile & Settings
            </h3>

            <div className="bg-blue-50 rounded-lg p-4 space-y-3">
              <p className="font-semibold">Accessing Your Profile:</p>
              <ol className="space-y-2 ml-4 text-sm">
                <li>1. Click your name/avatar in top right corner</li>
                <li>2. Select "Profile" from dropdown</li>
              </ol>

              <div className="bg-white rounded p-3 space-y-2">
                <p className="font-medium text-sm">In Profile, you can:</p>
                <ul className="text-xs space-y-1 ml-4">
                  <li>• Update your contact information</li>
                  <li>• Change your password</li>
                  <li>• Upload profile picture</li>
                  <li>• Set notification preferences</li>
                  <li>• View your activity history</li>
                  <li>• Download your data</li>
                </ul>
              </div>
            </div>

            <Alert className="border-yellow-200 bg-yellow-50">
              <Info className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                <strong>Security Tip:</strong> Always log out when done by clicking the logout button <LogOut className="h-4 w-4 inline" /> in the profile menu.
              </AlertDescription>
            </Alert>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-green-100 text-green-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">6</span>
              Mobile & Tablet Access
            </h3>

            <div className="bg-gray-50 rounded-lg p-4">
              <p className="font-semibold mb-3">Using on Mobile Devices:</p>
              <div className="space-y-2 text-sm">
                <p>• The system works on phones and tablets</p>
                <p>• Menu becomes hamburger icon <Menu className="h-4 w-4 inline" /> on small screens</p>
                <p>• Tap the menu icon to show/hide navigation</p>
                <p>• Tables can be scrolled horizontally</p>
                <p>• Use landscape mode for better viewing</p>
              </div>
            </div>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}