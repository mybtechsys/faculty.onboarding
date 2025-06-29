"use client";

import React from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { SchedulePageLayout } from "@/components/schedule/schedule-page-layout";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import axios from "axios";
import { ScheduleView } from "@/lib/types/schedule";

const mockScheduleData: ScheduleView = {
  entityId: "1",
  entityType: "FACULTY",
  entityName: "Dr. John Smith",
  semester: "Fall 2024",
  schedules: [
    {
      id: "1",
      day: "Monday",
      timeSlot: "07:00 - 10:00",
      startTime: "07:00",
      endTime: "10:00",
      courseCode: "CS101",
      courseName: "Introduction to Programming",
      section: "Section A",
      room: "Room 401",
      faculty: "Dr. John Smith",
      deliveryMode: "In Person",
      enrolledStudents: 35,
      capacity: 40,
    },
    {
      id: "2",
      day: "Monday",
      timeSlot: "14:00 - 16:00",
      startTime: "14:00",
      endTime: "16:00",
      courseCode: "CS202",
      courseName: "Data Structures",
      section: "Section B",
      room: "Room 302",
      faculty: "Dr. John Smith",
      deliveryMode: "In Person",
      enrolledStudents: 28,
      capacity: 35,
    },
    {
      id: "3",
      day: "Tuesday",
      timeSlot: "09:00 - 12:00",
      startTime: "09:00",
      endTime: "12:00",
      courseCode: "CS301",
      courseName: "Algorithms",
      section: "Section A",
      room: "Room 401",
      faculty: "Dr. John Smith",
      deliveryMode: "In Person",
      enrolledStudents: 30,
      capacity: 35,
    },
    {
      id: "4",
      day: "Wednesday",
      timeSlot: "07:00 - 10:00",
      startTime: "07:00",
      endTime: "10:00",
      courseCode: "CS101",
      courseName: "Introduction to Programming",
      section: "Section B",
      room: "Room 205",
      faculty: "Dr. John Smith",
      deliveryMode: "In Person",
      enrolledStudents: 38,
      capacity: 40,
    },
    {
      id: "5",
      day: "Wednesday",
      timeSlot: "13:00 - 15:00",
      startTime: "13:00",
      endTime: "15:00",
      courseCode: "CS404",
      courseName: "Software Engineering",
      section: "Section A",
      room: "Lab 3",
      faculty: "Dr. John Smith",
      deliveryMode: "Lab",
      enrolledStudents: 25,
      capacity: 30,
    },
    {
      id: "6",
      day: "Thursday",
      timeSlot: "10:00 - 13:00",
      startTime: "10:00",
      endTime: "13:00",
      courseCode: "CS202",
      courseName: "Data Structures",
      section: "Section A",
      room: "Room 401",
      faculty: "Dr. John Smith",
      deliveryMode: "In Person",
      enrolledStudents: 32,
      capacity: 35,
    },
    {
      id: "7",
      day: "Friday",
      timeSlot: "08:00 - 11:00",
      startTime: "08:00",
      endTime: "11:00",
      courseCode: "CS301",
      courseName: "Algorithms",
      section: "Section B",
      room: "Room 302",
      faculty: "Dr. John Smith",
      deliveryMode: "In Person",
      enrolledStudents: 29,
      capacity: 35,
    },
    {
      id: "8",
      day: "Friday",
      timeSlot: "14:00 - 17:00",
      startTime: "14:00",
      endTime: "17:00",
      courseCode: "CS505",
      courseName: "Machine Learning",
      section: "Section A",
      room: "Lab 5",
      faculty: "Dr. John Smith",
      deliveryMode: "Lab",
      enrolledStudents: 20,
      capacity: 25,
    },
  ],
  metadata: {
    totalClasses: 8,
    totalHours: 24,
    department: "Computer Science",
  },
};

export default function FacultySchedulePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const facultyId = params.facultyId as string;
  const semester = searchParams.get("semester");

  const { data, isLoading, error } = useQuery<ScheduleView>({
    queryKey: ["faculty-schedule", facultyId, semester],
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
          Failed to load faculty schedule. Please try again later.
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

  return (
    <SchedulePageLayout scheduleData={data} backUrl="/dashboard/faculty" />
  );
}
