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
  entityId: '401',
  entityType: 'ROOM',
  entityName: 'Room 401',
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
      day: 'Monday',
      timeSlot: '10:00 - 13:00',
      startTime: '10:00',
      endTime: '13:00',
      courseCode: 'MATH201',
      courseName: 'Calculus II',
      section: 'Section C',
      room: 'Room 401',
      faculty: 'Dr. Sarah Johnson',
      deliveryMode: 'In Person',
      enrolledStudents: 38,
      capacity: 40,
    },
    {
      id: '3',
      day: 'Tuesday',
      timeSlot: '09:00 - 12:00',
      startTime: '09:00',
      endTime: '12:00',
      courseCode: 'CS301',
      courseName: 'Algorithms',
      section: 'Section A',
      room: 'Room 401',
      faculty: 'Dr. John Smith',
      deliveryMode: 'In Person',
      enrolledStudents: 30,
      capacity: 35,
    },
    {
      id: '4',
      day: 'Wednesday',
      timeSlot: '07:00 - 10:00',
      startTime: '07:00',
      endTime: '10:00',
      courseCode: 'CS101',
      courseName: 'Introduction to Programming',
      section: 'Section B',
      room: 'Room 401',
      faculty: 'Dr. John Smith',
      deliveryMode: 'In Person',
      enrolledStudents: 38,
      capacity: 40,
    },
    {
      id: '5',
      day: 'Wednesday',
      timeSlot: '14:00 - 17:00',
      startTime: '14:00',
      endTime: '17:00',
      courseCode: 'PHY101',
      courseName: 'Physics I',
      section: 'Section A',
      room: 'Room 401',
      faculty: 'Dr. Michael Chen',
      deliveryMode: 'In Person',
      enrolledStudents: 32,
      capacity: 40,
    },
    {
      id: '6',
      day: 'Thursday',
      timeSlot: '10:00 - 13:00',
      startTime: '10:00',
      endTime: '13:00',
      courseCode: 'CS202',
      courseName: 'Data Structures',
      section: 'Section A',
      room: 'Room 401',
      faculty: 'Dr. John Smith',
      deliveryMode: 'In Person',
      enrolledStudents: 32,
      capacity: 35,
    },
    {
      id: '7',
      day: 'Friday',
      timeSlot: '08:00 - 11:00',
      startTime: '08:00',
      endTime: '11:00',
      courseCode: 'ENG101',
      courseName: 'Technical Writing',
      section: 'Section B',
      room: 'Room 401',
      faculty: 'Prof. Emily Davis',
      deliveryMode: 'In Person',
      enrolledStudents: 28,
      capacity: 40,
    },
    {
      id: '8',
      day: 'Friday',
      timeSlot: '13:00 - 15:00',
      startTime: '13:00',
      endTime: '15:00',
      courseCode: 'MATH101',
      courseName: 'Calculus I',
      section: 'Section D',
      room: 'Room 401',
      faculty: 'Dr. Sarah Johnson',
      deliveryMode: 'In Person',
      enrolledStudents: 35,
      capacity: 40,
    },
  ],
  metadata: {
    totalClasses: 8,
    totalHours: 24,
    primaryLocation: 'Main Building, 4th Floor',
  },
};

export default function RoomSchedulePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const roomId = params.roomId as string;
  const semester = searchParams.get('semester');

  const { data, isLoading, error } = useQuery<ScheduleView>({
    queryKey: ['room-schedule', roomId, semester],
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
          Failed to load room schedule. Please try again later.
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

  return <SchedulePageLayout scheduleData={data} backUrl="/dashboard/rooms" />;
}