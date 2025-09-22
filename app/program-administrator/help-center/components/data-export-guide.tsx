"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Search,
  Calendar,
  CheckCircle,
  AlertTriangle,
  Info,
  Database,
  BarChart3,
  PieChart,
  TrendingUp,
  Users,
  Clock,
  FolderOpen
} from "lucide-react";

export function DataExportGuide() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Complete Guide to Data Export & Reports</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">1</span>
              Understanding Available Data
            </h3>

            <Alert className="border-purple-200 bg-purple-50">
              <Database className="h-4 w-4 text-purple-600" />
              <AlertDescription className="text-purple-800">
                All data in the system can be exported for external analysis, reporting, and record-keeping.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  Faculty Data
                </h4>
                <ul className="text-sm space-y-1 ml-6">
                  <li>• Personal information</li>
                  <li>• Contact details</li>
                  <li>• Department & designation</li>
                  <li>• Onboarding status</li>
                  <li>• Schedule assignments</li>
                  <li>• Completion records</li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-green-600" />
                  Schedule Data
                </h4>
                <ul className="text-sm space-y-1 ml-6">
                  <li>• Schedule details</li>
                  <li>• Assigned faculty lists</li>
                  <li>• Attendance records</li>
                  <li>• Completion rates</li>
                  <li>• Session feedback</li>
                  <li>• Timeline information</li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                  Analytics Data
                </h4>
                <ul className="text-sm space-y-1 ml-6">
                  <li>• Onboarding progress</li>
                  <li>• Department statistics</li>
                  <li>• Completion trends</li>
                  <li>• Performance metrics</li>
                  <li>• Time-based analysis</li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <FileText className="h-5 w-5 text-orange-600" />
                  Document Records
                </h4>
                <ul className="text-sm space-y-1 ml-6">
                  <li>• Uploaded documents</li>
                  <li>• Verification status</li>
                  <li>• Submission dates</li>
                  <li>• Document types</li>
                  <li>• Approval history</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">2</span>
              Step-by-Step: Exporting Faculty Data
            </h3>

            <div className="space-y-4">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  This is the most common export - getting a list of all faculty with their details.
                </AlertDescription>
              </Alert>

              <div className="border-l-4 border-purple-500 pl-4 space-y-4">
                <div className="space-y-2">
                  <p className="font-semibold flex items-center gap-2">
                    <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">1</span>
                    Navigate to Faculty Page
                  </p>
                  <div className="bg-gray-50 p-3 rounded ml-8">
                    <p className="text-sm">Click "Faculty" in the left sidebar menu</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold flex items-center gap-2">
                    <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">2</span>
                    Apply Filters (Optional)
                  </p>
                  <div className="bg-gray-50 p-3 rounded ml-8 space-y-2">
                    <p className="text-sm font-medium">You can filter before exporting:</p>
                    <ul className="text-sm space-y-1 ml-4">
                      <li>• <strong>By Department:</strong> Select from dropdown (e.g., "Computer Science")</li>
                      <li>• <strong>By Status:</strong> Active, Inactive, or Pending</li>
                      <li>• <strong>By Date:</strong> Joined after/before specific dates</li>
                      <li>• <strong>By Search:</strong> Type name or email in search box</li>
                    </ul>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold flex items-center gap-2">
                    <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">3</span>
                    Click Export Button
                  </p>
                  <div className="bg-gray-50 p-3 rounded ml-8">
                    <p className="text-sm">Look for the "Export" button with <Download className="h-4 w-4 inline" /> icon at the top right of the table</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold flex items-center gap-2">
                    <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">4</span>
                    Choose Format
                  </p>
                  <div className="bg-gray-50 p-3 rounded ml-8 space-y-2">
                    <p className="text-sm font-medium">Select your preferred format:</p>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <div className="flex items-center gap-2 p-2 bg-white rounded border">
                        <FileSpreadsheet className="h-4 w-4 text-green-600" />
                        <div>
                          <p className="text-sm font-medium">Excel (.xlsx)</p>
                          <p className="text-xs text-muted-foreground">Best for analysis</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 p-2 bg-white rounded border">
                        <FileText className="h-4 w-4 text-blue-600" />
                        <div>
                          <p className="text-sm font-medium">CSV (.csv)</p>
                          <p className="text-xs text-muted-foreground">Universal format</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold flex items-center gap-2">
                    <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">5</span>
                    Download Starts
                  </p>
                  <div className="bg-green-50 p-3 rounded ml-8">
                    <p className="text-sm">File will download to your computer's Downloads folder</p>
                    <p className="text-xs text-muted-foreground mt-1">Filename: Faculty_Export_2025-01-15.xlsx</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">3</span>
              Exporting Schedule & Attendance Data
            </h3>

            <div className="bg-blue-50 rounded-lg p-4 space-y-3">
              <p className="font-semibold">Quick Method:</p>
              <ol className="space-y-2 ml-4">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-blue-700">1.</span>
                  <span className="text-sm">Go to Schedules page</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-blue-700">2.</span>
                  <span className="text-sm">Find your schedule</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-blue-700">3.</span>
                  <span className="text-sm">Click the three dots menu (...)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-blue-700">4.</span>
                  <span className="text-sm">Select "Export Attendance"</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-blue-700">5.</span>
                  <span className="text-sm">Choose Excel or CSV format</span>
                </li>
              </ol>
            </div>

            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700">
                <strong>What's included in attendance export:</strong> Faculty names, email, attendance status, completion date, feedback scores, and notes.
              </AlertDescription>
            </Alert>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">4</span>
              Generating Reports
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Monthly Progress Report</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm text-muted-foreground">Shows onboarding progress for the month</p>
                    <div className="bg-gray-50 p-2 rounded text-xs space-y-1">
                      <p>• Go to Reports → Monthly Progress</p>
                      <p>• Select month and year</p>
                      <p>• Click "Generate Report"</p>
                      <p>• Download as PDF or Excel</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Department Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm text-muted-foreground">Statistics by department</p>
                    <div className="bg-gray-50 p-2 rounded text-xs space-y-1">
                      <p>• Go to Reports → Department Stats</p>
                      <p>• Select departments to include</p>
                      <p>• Choose date range</p>
                      <p>• Export with charts included</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Completion Certificates</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm text-muted-foreground">Bulk generate certificates</p>
                    <div className="bg-gray-50 p-2 rounded text-xs space-y-1">
                      <p>• Go to Schedules → Select schedule</p>
                      <p>• Click "Generate Certificates"</p>
                      <p>• Choose completed faculty only</p>
                      <p>• Download as ZIP file</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Custom Report</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm text-muted-foreground">Build your own report</p>
                    <div className="bg-gray-50 p-2 rounded text-xs space-y-1">
                      <p>• Go to Reports → Custom</p>
                      <p>• Select data fields to include</p>
                      <p>• Apply filters and date range</p>
                      <p>• Save template for reuse</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">5</span>
              Understanding Excel Files After Export
            </h3>

            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <p className="font-semibold">When you open the Excel file, you'll see:</p>

              <div className="space-y-3">
                <div className="bg-white p-3 rounded border">
                  <p className="font-medium text-sm mb-1">Sheet 1: Main Data</p>
                  <p className="text-xs text-muted-foreground">All your exported records with column headers</p>
                  <div className="mt-2 text-xs">
                    <p className="font-medium mb-1">Common columns:</p>
                    <div className="grid grid-cols-2 gap-1 text-muted-foreground">
                      <span>• Name</span>
                      <span>• Department</span>
                      <span>• Email</span>
                      <span>• Status</span>
                      <span>• Phone</span>
                      <span>• Join Date</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-3 rounded border">
                  <p className="font-medium text-sm mb-1">Sheet 2: Summary (if applicable)</p>
                  <p className="text-xs text-muted-foreground">Statistics and totals</p>
                </div>

                <div className="bg-white p-3 rounded border">
                  <p className="font-medium text-sm mb-1">Formatting Tips:</p>
                  <ul className="text-xs space-y-1 text-muted-foreground">
                    <li>• Data starts from row 2 (row 1 has headers)</li>
                    <li>• Dates are in YYYY-MM-DD format</li>
                    <li>• Status values: ACTIVE, INACTIVE, PENDING</li>
                    <li>• Empty cells mean no data available</li>
                  </ul>
                </div>
              </div>
            </div>

            <Alert className="border-yellow-200 bg-yellow-50">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                <strong>Privacy Reminder:</strong> Exported files contain sensitive information. Store them securely and share only with authorized personnel.
              </AlertDescription>
            </Alert>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">6</span>
              Troubleshooting Export Issues
            </h3>

            <div className="space-y-3">
              <div className="border rounded-lg p-3 space-y-2">
                <p className="font-medium text-sm">Export button not working?</p>
                <ul className="text-xs space-y-1 ml-4 text-muted-foreground">
                  <li>• Check your internet connection</li>
                  <li>• Try refreshing the page (F5)</li>
                  <li>• Clear browser cache</li>
                  <li>• Try a different browser</li>
                </ul>
              </div>

              <div className="border rounded-lg p-3 space-y-2">
                <p className="font-medium text-sm">File won't open in Excel?</p>
                <ul className="text-xs space-y-1 ml-4 text-muted-foreground">
                  <li>• Make sure Excel is installed</li>
                  <li>• Try opening with Google Sheets</li>
                  <li>• Check if file downloaded completely</li>
                  <li>• Try CSV format instead</li>
                </ul>
              </div>

              <div className="border rounded-lg p-3 space-y-2">
                <p className="font-medium text-sm">Missing data in export?</p>
                <ul className="text-xs space-y-1 ml-4 text-muted-foreground">
                  <li>• Remove filters and try again</li>
                  <li>• Check your date range selection</li>
                  <li>• Ensure you have permission to view all data</li>
                  <li>• Contact admin if issue persists</li>
                </ul>
              </div>
            </div>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}