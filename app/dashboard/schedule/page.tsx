"use client";

import { useState } from "react";
import { Calendar, Clock, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScheduleTable } from "@/components/schedule-table";
import { AddScheduleDialog } from "@/app/dashboard/schedule/components/add-schedule-dialog";
import { EditScheduleDialog } from "@/app/dashboard/schedule/components/edit-schedule-dialog";

// Define the Schedule type
export interface Schedule {
  id: string;
  subject: string;
  section: string;
  days: string;
  timeStart: string;
  timeEnd: string;
  room: string;
  instructor: string;
  status: "active" | "inactive";
}

// Sample data
const initialSchedules: Schedule[] = [
  {
    id: "SCH001",
    subject: "CS101 - Introduction to Computer Science",
    section: "CS-1A",
    days: "MWF",
    timeStart: "08:00",
    timeEnd: "09:30",
    room: "Science Hall 101",
    instructor: "Dr. Alan Turing",
    status: "active",
  },
  {
    id: "SCH002",
    subject: "MATH201 - Calculus I",
    section: "MATH-2B",
    days: "TTh",
    timeStart: "10:00",
    timeEnd: "11:30",
    room: "Math Building 203",
    instructor: "Dr. John Nash",
    status: "active",
  },
  {
    id: "SCH003",
    subject: "PHYS101 - Physics for Scientists and Engineers",
    section: "PHYS-1A",
    days: "MWF",
    timeStart: "13:00",
    timeEnd: "14:30",
    room: "Science Hall 305",
    instructor: "Dr. Marie Curie",
    status: "active",
  },
  {
    id: "SCH004",
    subject: "BIO150 - Introduction to Biology",
    section: "BIO-1C",
    days: "TTh",
    timeStart: "14:00",
    timeEnd: "15:30",
    room: "Biology Lab 102",
    instructor: "Dr. Jane Goodall",
    status: "inactive",
  },
  {
    id: "SCH005",
    subject: "CS201 - Data Structures and Algorithms",
    section: "CS-2A",
    days: "MWF",
    timeStart: "10:00",
    timeEnd: "11:30",
    room: "Computer Lab A",
    instructor: "Dr. Ada Lovelace",
    status: "active",
  },
];

// Sample subjects for dropdown
export const subjects = [
  "CS101 - Introduction to Computer Science",
  "CS201 - Data Structures and Algorithms",
  "CS301 - Database Systems",
  "CS401 - Artificial Intelligence",
  "MATH101 - College Algebra",
  "MATH201 - Calculus I",
  "MATH301 - Linear Algebra",
  "PHYS101 - Physics for Scientists and Engineers",
  "PHYS201 - Electricity and Magnetism",
  "BIO150 - Introduction to Biology",
  "CHEM101 - General Chemistry",
];

// Sample sections for dropdown
export const sections = [
  "CS-1A",
  "CS-1B",
  "CS-2A",
  "CS-2B",
  "MATH-1A",
  "MATH-1B",
  "MATH-2A",
  "MATH-2B",
  "PHYS-1A",
  "PHYS-1B",
  "BIO-1A",
  "BIO-1B",
  "BIO-1C",
];

// Sample rooms for dropdown
export const rooms = [
  "Science Hall 101",
  "Science Hall 102",
  "Science Hall 305",
  "Math Building 203",
  "Math Building 204",
  "Computer Lab A",
  "Computer Lab B",
  "Biology Lab 102",
  "Chemistry Lab 201",
  "Lecture Hall 301",
  "Lecture Hall 302",
];

// Sample instructors for dropdown
export const instructors = [
  "Dr. Alan Turing",
  "Dr. John Nash",
  "Dr. Marie Curie",
  "Dr. Jane Goodall",
  "Dr. Ada Lovelace",
  "Dr. Richard Feynman",
  "Dr. Albert Einstein",
  "Dr. Rosalind Franklin",
  "Dr. Stephen Hawking",
  "Dr. Grace Hopper",
];

// Sample curricula for dropdown
export const curricula = [
  "Computer Science",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Engineering",
  "Business Administration",
  "Psychology",
  "All Curricula",
];

// Sample academic years
export const academicYears = [
  "2022-2023",
  "2023-2024",
  "2024-2025",
  "2025-2026",
  "All Years",
];

// Sample semesters
export const semesters = ["First", "Second", "Summer", "All Semesters"];

export default function SchedulePage() {
  const [schedules, setSchedules] = useState<Schedule[]>(initialSchedules);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(
    null
  );

  // Filters
  const [curriculumFilter, setCurriculumFilter] =
    useState<string>("All Curricula");
  const [academicYearFilter, setAcademicYearFilter] =
    useState<string>("All Years");
  const [semesterFilter, setSemesterFilter] = useState<string>("All Semesters");

  // Function to add a new schedule
  const handleAddSchedule = (schedule: Omit<Schedule, "id">) => {
    // Generate a simple ID (in a real app, this would come from the backend)
    const newId = `SCH${String(schedules.length + 1).padStart(3, "0")}`;

    const newSchedule: Schedule = {
      id: newId,
      ...schedule,
    };

    setSchedules([...schedules, newSchedule]);
    setIsAddDialogOpen(false);
  };

  // Function to edit a schedule
  const handleEditSchedule = (updatedSchedule: Schedule) => {
    setSchedules(
      schedules.map(schedule =>
        schedule.id === updatedSchedule.id ? updatedSchedule : schedule
      )
    );
    setIsEditDialogOpen(false);
    setSelectedSchedule(null);
  };

  // Function to toggle schedule status
  const handleToggleStatus = (id: string) => {
    setSchedules(
      schedules.map(schedule =>
        schedule.id === id
          ? {
              ...schedule,
              status: schedule.status === "active" ? "inactive" : "active",
            }
          : schedule
      )
    );
  };

  // Function to open edit dialog
  const handleEdit = (schedule: Schedule) => {
    setSelectedSchedule(schedule);
    setIsEditDialogOpen(true);
  };

  // Function to filter schedules based on selected filters
  const filteredSchedules = schedules.filter(schedule => {
    // In a real app, you would have more detailed filtering logic based on your data structure
    // This is a simplified example

    // Extract curriculum from subject (simplified example)
    const subjectPrefix = schedule.subject.split(" ")[0].substring(0, 2);
    const curriculum =
      subjectPrefix === "CS"
        ? "Computer Science"
        : subjectPrefix === "MA"
        ? "Mathematics"
        : subjectPrefix === "PH"
        ? "Physics"
        : subjectPrefix === "BI"
        ? "Biology"
        : subjectPrefix === "CH"
        ? "Chemistry"
        : "Other";

    // Check if the schedule matches the selected filters
    const matchesCurriculum =
      curriculumFilter === "All Curricula" || curriculum === curriculumFilter;

    // In a real app, you would have actual academic year and semester fields
    // This is just a placeholder for the example
    const matchesAcademicYear = academicYearFilter === "All Years" || true;
    const matchesSemester = semesterFilter === "All Semesters" || true;

    return matchesCurriculum && matchesAcademicYear && matchesSemester;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Schedule</h1>
          <p className="text-muted-foreground">
            Manage class schedules and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Schedule
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>
            Filter schedules by curriculum, academic year, and semester
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="curriculum-filter"
                className="text-sm font-medium"
              >
                Filter by Curriculum:
              </label>
              <Select
                value={curriculumFilter}
                onValueChange={setCurriculumFilter}
              >
                <SelectTrigger id="curriculum-filter">
                  <SelectValue placeholder="Select curriculum" />
                </SelectTrigger>
                <SelectContent>
                  {curricula.map(curriculum => (
                    <SelectItem key={curriculum} value={curriculum}>
                      {curriculum}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="academic-year-filter"
                className="text-sm font-medium"
              >
                Filter by Academic Year:
              </label>
              <Select
                value={academicYearFilter}
                onValueChange={setAcademicYearFilter}
              >
                <SelectTrigger id="academic-year-filter">
                  <SelectValue placeholder="Select academic year" />
                </SelectTrigger>
                <SelectContent>
                  {academicYears.map(year => (
                    <SelectItem key={year} value={year}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="semester-filter" className="text-sm font-medium">
                Filter by Semester:
              </label>
              <Select value={semesterFilter} onValueChange={setSemesterFilter}>
                <SelectTrigger id="semester-filter">
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  {semesters.map(semester => (
                    <SelectItem key={semester} value={semester}>
                      {semester}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredSchedules.length}</div>
            <p className="text-xs text-muted-foreground">Scheduled classes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Classes
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                filteredSchedules.filter(
                  schedule => schedule.status === "active"
                ).length
              }
            </div>
            <p className="text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Morning Classes
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                filteredSchedules.filter(schedule => {
                  const startHour = Number.parseInt(
                    schedule.timeStart.split(":")[0]
                  );
                  return startHour < 12;
                }).length
              }
            </div>
            <p className="text-xs text-muted-foreground">Before 12:00 PM</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Afternoon Classes
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                filteredSchedules.filter(schedule => {
                  const startHour = Number.parseInt(
                    schedule.timeStart.split(":")[0]
                  );
                  return startHour >= 12;
                }).length
              }
            </div>
            <p className="text-xs text-muted-foreground">After 12:00 PM</p>
          </CardContent>
        </Card>
      </div>

      <ScheduleTable
        schedules={filteredSchedules}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
      />

      <AddScheduleDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddSchedule}
      />

      {selectedSchedule && (
        <EditScheduleDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          schedule={selectedSchedule}
          onSave={handleEditSchedule}
        />
      )}
    </div>
  );
}
