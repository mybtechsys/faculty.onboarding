"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, Calendar, Users } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import api from "@/lib/api";
import { exportToCSV } from "@/lib/utils/export";
import { toast } from "sonner";

interface ReportData {
  sectionsCreated: number;
  schedulesCreated: number;
  recentSections: any[];
  recentSchedules: any[];
}

export default function ProgramAdministratorReportsPage() {
  const { user } = useAuthStore();
  const [reportData, setReportData] = useState<ReportData>({
    sectionsCreated: 0,
    schedulesCreated: 0,
    recentSections: [],
    recentSchedules: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      // Fetch sections created by this user
      const sectionsResponse = await api.get(`/sections?createdById=${user?.id}&size=100`);
      const schedulesResponse = await api.get(`/schedules?createdById=${user?.id}&size=100`);
      
      setReportData({
        sectionsCreated: sectionsResponse.data?.data?.totalElements || 0,
        schedulesCreated: schedulesResponse.data?.data?.totalElements || 0,
        recentSections: sectionsResponse.data?.data?.content?.slice(0, 5) || [],
        recentSchedules: schedulesResponse.data?.data?.content?.slice(0, 5) || [],
      });
    } catch (error) {
      console.error("Failed to fetch report data:", error);
    } finally {
      setLoading(false);
    }
  };

  const exportSectionsReport = () => {
    if (reportData.recentSections.length === 0) {
      toast.error("No sections data to export");
      return;
    }

    const exportData = reportData.recentSections.map((section) => ({
      name: section.name,
      yearLevel: section.yearLevel,
      semester: section.semester,
      status: section.status,
      createdAt: new Date(section.createdAt).toLocaleDateString(),
    }));

    exportToCSV(
      exportData,
      `sections-report-${new Date().toISOString().split("T")[0]}`,
      [
        { key: "name", label: "Section Name" },
        { key: "yearLevel", label: "Year Level" },
        { key: "semester", label: "Semester" },
        { key: "status", label: "Status" },
        { key: "createdAt", label: "Created Date" },
      ]
    );
    toast.success("Sections report exported successfully");
  };

  const exportSchedulesReport = () => {
    if (reportData.recentSchedules.length === 0) {
      toast.error("No schedules data to export");
      return;
    }

    const exportData = reportData.recentSchedules.map((schedule) => ({
      code: schedule.code,
      facultyName: schedule.facultyName,
      roomName: schedule.roomName,
      day: schedule.day,
      timeFrom: schedule.timeFrom,
      timeTo: schedule.timeTo,
      status: schedule.status,
      createdAt: new Date(schedule.createdAt).toLocaleDateString(),
    }));

    exportToCSV(
      exportData,
      `schedules-report-${new Date().toISOString().split("T")[0]}`,
      [
        { key: "code", label: "Subject Code" },
        { key: "facultyName", label: "Faculty" },
        { key: "roomName", label: "Room" },
        { key: "day", label: "Day" },
        { key: "timeFrom", label: "Time From" },
        { key: "timeTo", label: "Time To" },
        { key: "status", label: "Status" },
        { key: "createdAt", label: "Created Date" },
      ]
    );
    toast.success("Schedules report exported successfully");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground">
          View and export reports for your institute
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Sections Report
              </span>
              <Button size="sm" variant="outline" onClick={exportSectionsReport}>
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Total Sections Created
                </span>
                <span className="font-semibold">{reportData.sectionsCreated}</span>
              </div>
              
              {reportData.recentSections.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Recent Sections:</p>
                  <ul className="space-y-1">
                    {reportData.recentSections.map((section) => (
                      <li key={section.id} className="text-sm text-muted-foreground">
                        • {section.name} ({section.yearLevel} - {section.semester})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Schedules Report
              </span>
              <Button size="sm" variant="outline" onClick={exportSchedulesReport}>
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Total Schedules Created
                </span>
                <span className="font-semibold">{reportData.schedulesCreated}</span>
              </div>
              
              {reportData.recentSchedules.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Recent Schedules:</p>
                  <ul className="space-y-1">
                    {reportData.recentSchedules.map((schedule) => (
                      <li key={schedule.id} className="text-sm text-muted-foreground">
                        • {schedule.code} - {schedule.day} ({schedule.timeFrom} - {schedule.timeTo})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="h-5 w-5 mr-2" />
            Activity Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center">
              <p className="text-2xl font-bold">{reportData.sectionsCreated}</p>
              <p className="text-sm text-muted-foreground">Sections Created</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{reportData.schedulesCreated}</p>
              <p className="text-sm text-muted-foreground">Schedules Created</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">
                {reportData.sectionsCreated + reportData.schedulesCreated}
              </p>
              <p className="text-sm text-muted-foreground">Total Records</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}