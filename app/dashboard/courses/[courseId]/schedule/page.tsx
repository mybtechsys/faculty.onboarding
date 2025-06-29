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

const mockScheduleData: ScheduleView = {
  entityId: 'CS101',
  entityType: 'SECTION',
  entityName: 'CS101 - Introduction to Programming',
  semester: 'Fall 2024',
  schedules: [
    {
      id: '1',
      day: 'Monday',
      timeSlot: '07:00 - 10:00',
      startTime: '07:00',
      endTime: '10:00',
      courseCode: 'CS101',
      courseName: 'Introduction to Programming',
      section: 'Section A',
      room: 'Room 401',
      faculty: 'Dr. John Smith',
      deliveryMode: 'In Person',
      enrolledStudents: 35,
      capacity: 40,
    },
    {
      id: '2',
      day: 'Wednesday',
      timeSlot: '07:00 - 10:00',
      startTime: '07:00',
      endTime: '10:00',
      courseCode: 'CS101',
      courseName: 'Introduction to Programming',
      section: 'Section A',
      room: 'Room 401',
      faculty: 'Dr. John Smith',
      deliveryMode: 'In Person',
      enrolledStudents: 35,
      capacity: 40,
    },
    {
      id: '3',
      day: 'Wednesday',
      timeSlot: '10:00 - 13:00',
      startTime: '10:00',
      endTime: '13:00',
      courseCode: 'CS101',
      courseName: 'Introduction to Programming',
      section: 'Section B',
      room: 'Room 205',
      faculty: 'Dr. John Smith',
      deliveryMode: 'In Person',
      enrolledStudents: 38,
      capacity: 40,
    },
    {
      id: '4',
      day: 'Thursday',
      timeSlot: '14:00 - 17:00',
      startTime: '14:00',
      endTime: '17:00',
      courseCode: 'CS101',
      courseName: 'Introduction to Programming',
      section: 'Section C',
      room: 'Lab 2',
      faculty: 'Prof. Michael Brown',
      deliveryMode: 'Lab',
      enrolledStudents: 25,
      capacity: 30,
    },
    {
      id: '5',
      day: 'Friday',
      timeSlot: '09:00 - 12:00',
      startTime: '09:00',
      endTime: '12:00',
      courseCode: 'CS101',
      courseName: 'Introduction to Programming',
      section: 'Section D',
      room: 'Room 301',
      faculty: 'Dr. Lisa Anderson',
      deliveryMode: 'In Person',
      enrolledStudents: 30,
      capacity: 35,
    },
    {
      id: '6',
      day: 'Saturday',
      timeSlot: '09:00 - 12:00',
      startTime: '09:00',
      endTime: '12:00',
      courseCode: 'CS101',
      courseName: 'Introduction to Programming',
      section: 'Section E (Weekend)',
      room: 'Room 401',
      faculty: 'Prof. Michael Brown',
      deliveryMode: 'In Person',
      enrolledStudents: 20,
      capacity: 30,
    },
  ],
  metadata: {
    totalClasses: 6,
    totalHours: 18,
    department: 'Computer Science',
  },
};

export default function CourseSchedulePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const courseId = params.courseId as string;
  const semester = searchParams.get('semester');

  const { data, isLoading, error } = useQuery<ScheduleView>({
    queryKey: ['course-schedule', courseId, semester],
    queryFn: async () => {
      return mockScheduleData;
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
          Failed to load course schedule. Please try again later.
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

  return <SchedulePageLayout scheduleData={data} backUrl="/dashboard/courses" />;
}