'use client';

import React from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { SchedulePageLayout } from '@/components/schedule/schedule-page-layout';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, FileText } from 'lucide-react';
import axios from 'axios';
import { ScheduleView } from '@/lib/types/schedule';
import { useSection } from '../../hooks/use-sections';
import { Button } from '@/components/ui/button';
import { generateSectionSchedulePDF } from '@/lib/utils/section-schedule-pdf';

const mockScheduleData: ScheduleView = {
  entityId: 'BSCS-2A',
  entityType: 'SECTION',
  entityName: 'BSCS 2A - Second Year',
  semester: 'Fall 2024',
  schedules: [
    {
      id: '1',
      day: 'Monday',
      timeSlot: '07:00 - 10:00',
      startTime: '07:00',
      endTime: '10:00',
      courseCode: 'CS201',
      courseName: 'Data Structures',
      section: 'BSCS 2A',
      room: 'Room 302',
      faculty: 'Dr. John Smith',
      deliveryMode: 'In Person',
      enrolledStudents: 35,
      capacity: 40,
    },
    {
      id: '2',
      day: 'Monday',
      timeSlot: '13:00 - 16:00',
      startTime: '13:00',
      endTime: '16:00',
      courseCode: 'CS202',
      courseName: 'Database Systems',
      section: 'BSCS 2A',
      room: 'Lab 3',
      faculty: 'Prof. Sarah Johnson',
      deliveryMode: 'Lab',
      enrolledStudents: 35,
      capacity: 40,
    },
    {
      id: '3',
      day: 'Tuesday',
      timeSlot: '09:00 - 12:00',
      startTime: '09:00',
      endTime: '12:00',
      courseCode: 'MATH201',
      courseName: 'Discrete Mathematics',
      section: 'BSCS 2A',
      room: 'Room 401',
      faculty: 'Dr. Michael Chen',
      deliveryMode: 'In Person',
      enrolledStudents: 35,
      capacity: 40,
    },
    {
      id: '4',
      day: 'Wednesday',
      timeSlot: '07:00 - 10:00',
      startTime: '07:00',
      endTime: '10:00',
      courseCode: 'CS203',
      courseName: 'Object-Oriented Programming',
      section: 'BSCS 2A',
      room: 'Lab 2',
      faculty: 'Dr. Lisa Anderson',
      deliveryMode: 'Lab',
      enrolledStudents: 35,
      capacity: 40,
    },
    {
      id: '5',
      day: 'Thursday',
      timeSlot: '10:00 - 13:00',
      startTime: '10:00',
      endTime: '13:00',
      courseCode: 'CS201',
      courseName: 'Data Structures',
      section: 'BSCS 2A',
      room: 'Lab 4',
      faculty: 'Dr. John Smith',
      deliveryMode: 'Lab',
      enrolledStudents: 35,
      capacity: 40,
    },
    {
      id: '6',
      day: 'Friday',
      timeSlot: '08:00 - 11:00',
      startTime: '08:00',
      endTime: '11:00',
      courseCode: 'GE201',
      courseName: 'Ethics and Society',
      section: 'BSCS 2A',
      room: 'Room 205',
      faculty: 'Prof. Emily Davis',
      deliveryMode: 'In Person',
      enrolledStudents: 35,
      capacity: 40,
    },
  ],
  metadata: {
    totalClasses: 6,
    totalHours: 18,
    department: 'Computer Science',
  },
};

export default function SectionSchedulePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const sectionId = params.sectionId as string;
  const semester = searchParams.get('semester');

  // Fetch section details
  const { data: sectionData } = useSection(sectionId);

  const { data, isLoading, error } = useQuery<ScheduleView>({
    queryKey: ['section-schedule', sectionId, semester],
    queryFn: async () => {
      return mockScheduleData;
    },
  });

  const handlePrintSchedule = () => {
    if (!data || !sectionData) return;

    // Get settings from localStorage
    let settings = {
      institutionName: 'Dalubhasaang Politekniko ng Lungsod ng Baliwag',
      departmentName: 'INSTITUTE OF ARTS AND SCIENCES',
      programName: sectionData.curriculum?.program?.name,
      leftLogo: undefined as string | undefined,
      rightLogo: undefined as string | undefined,
    };

    try {
      const savedSettings = localStorage.getItem('scheduleSettings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        settings = {
          ...settings,
          ...parsed,
          programName: sectionData.curriculum?.program?.name || parsed.programName,
        };
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }

    const pdf = generateSectionSchedulePDF({
      section: sectionData,
      scheduleView: data,
      ...settings,
    });

    // Open PDF in new window
    const pdfUrl = pdf.output('bloburl');
    window.open(pdfUrl, '_blank');
  };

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

  return <SchedulePageLayout 
    scheduleData={data} 
    backUrl="/dashboard/sections" 
    customPrintHandler={handlePrintSchedule}
  />;
}