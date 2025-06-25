'use client';

import React from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { SchedulePageLayout } from '@/components/schedule/schedule-page-layout';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import axios from 'axios';
import { ScheduleView } from '@/lib/types/schedule';

export default function SectionSchedulePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const sectionId = params.sectionId as string;
  const semester = searchParams.get('semester');

  const { data, isLoading, error } = useQuery<ScheduleView>({
    queryKey: ['section-schedule', sectionId, semester],
    queryFn: async () => {
      const response = await axios.get(`/api/schedules/view/section/${sectionId}`, {
        params: semester ? { semester } : {},
      });
      return response.data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load section schedule. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (!data) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>No schedule data available.</AlertDescription>
      </Alert>
    );
  }

  return <SchedulePageLayout scheduleData={data} backUrl="/dashboard/sections" />;
}