'use client';

import React, { useRef } from 'react';
import { ScheduleTable } from './schedule-table';
import { ScheduleExportButton } from './schedule-export-button';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, Clock, Hash } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ScheduleView } from '@/lib/types/schedule';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface SchedulePageLayoutProps {
  scheduleData: ScheduleView;
  backUrl: string;
}

export function SchedulePageLayout({ scheduleData, backUrl }: SchedulePageLayoutProps) {
  const router = useRouter();
  const tableRef = useRef<HTMLDivElement>(null);

  const getEntityTypeLabel = () => {
    switch (scheduleData.entityType) {
      case 'FACULTY':
        return 'Faculty';
      case 'ROOM':
        return 'Room';
      case 'SECTION':
        return 'Section';
      default:
        return 'Entity';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(backUrl)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {scheduleData.entityName} Schedule
            </h1>
            <p className="text-sm text-muted-foreground">
              {getEntityTypeLabel()} Schedule for {scheduleData.semester}
            </p>
          </div>
        </div>
        <ScheduleExportButton
          tableRef={tableRef}
          entityName={scheduleData.entityName}
          entityType={scheduleData.entityType}
        />
      </div>

      {/* Metadata Cards */}
      {scheduleData.metadata && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
              <Hash className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{scheduleData.metadata.totalClasses}</div>
              <p className="text-xs text-muted-foreground">Active classes</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Hours</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{scheduleData.metadata.totalHours}</div>
              <p className="text-xs text-muted-foreground">Teaching hours per week</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {scheduleData.metadata.department ? 'Department' : 'Location'}
              </CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {scheduleData.metadata.department || scheduleData.metadata.primaryLocation || 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground">
                {scheduleData.metadata.department ? 'Primary department' : 'Primary location'}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Schedule Table */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Schedule</CardTitle>
          <CardDescription>
            Classes scheduled from Monday to Sunday, 7:00 AM to 9:00 PM
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div ref={tableRef}>
            <ScheduleTable
              schedules={scheduleData.schedules}
              entityType={scheduleData.entityType}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}