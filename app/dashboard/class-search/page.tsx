"use client";

import { useState } from "react";
import { useSubjects } from "../subjects/hooks/use-subjects";
import { useQuery } from "@tanstack/react-query";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table/data-table";
import { ModalityLabel } from "@/components/mappers/EnumLabel";
import { dayOfWeekOptions } from "@/components/mappers/enum-mappers";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";

// Types for class search result
interface ClassSearchResult {
  id: string;
  section: string;
  code: string;
  title: string;
  modality: string;
  set: string;
  faculty: string;
  room: string;
  day: string;
  from: string;
  to: string;
}

const SEMESTER_OPTIONS = [
  { value: "FIRST_SEMESTER", label: "First Semester" },
  { value: "SECOND_SEMESTER", label: "Second Semester" },
  { value: "SUMMER", label: "Summer" },
  { value: "INTERSESSION", label: "Intersession" },
];

// Mock data for class search results
const MOCK_RESULTS: ClassSearchResult[] = [
  {
    id: "1",
    section: "A",
    code: "MATH101",
    title: "Calculus I",
    modality: "FACE_TO_FACE",
    set: "1",
    faculty: "Dr. Smith",
    room: "101",
    day: "Monday",
    from: "08:00",
    to: "09:30",
  },
  {
    id: "2",
    section: "B",
    code: "ENG201",
    title: "English Literature",
    modality: "ONLINE",
    set: "2",
    faculty: "Prof. Johnson",
    room: "Online",
    day: "Tuesday",
    from: "10:00",
    to: "11:30",
  },
  {
    id: "3",
    section: "C",
    code: "CS301",
    title: "Data Structures",
    modality: "HYBRID",
    set: "1",
    faculty: "Dr. Lee",
    room: "202",
    day: "Wednesday",
    from: "13:00",
    to: "14:30",
  },
];

export default function ClassSearchPage() {
  const [subject, setSubject] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [semester, setSemester] = useState("");
  const [searchClicked, setSearchClicked] = useState(false);

  // Remove useSubjects and useQuery, but keep subject dropdown for UI
  const subjects = [
    { id: "1", code: "MATH101", name: "Calculus I" },
    { id: "2", code: "ENG201", name: "English Literature" },
    { id: "3", code: "CS301", name: "Data Structures" },
  ];

  // Always show mock data
  const results = MOCK_RESULTS;
  const isLoading = false;

  const columns: ColumnDef<ClassSearchResult>[] = [
    { accessorKey: "id", header: "ID" },
    { accessorKey: "section", header: "Section" },
    { accessorKey: "code", header: "Code" },
    { accessorKey: "title", header: "Title" },
    {
      accessorKey: "modality",
      header: "Modality",
      cell: ({ row }) => <ModalityLabel value={row.getValue("modality")} />, // Use badge/label
    },
    { accessorKey: "set", header: "Set" },
    { accessorKey: "faculty", header: "Faculty" },
    { accessorKey: "room", header: "Room" },
    { accessorKey: "day", header: "Day" },
    { accessorKey: "from", header: "From" },
    { accessorKey: "to", header: "To" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Subject</label>
          <Select value={subject} onValueChange={setSubject}>
            <SelectTrigger>
              <SelectValue placeholder="Select subject" />
            </SelectTrigger>
            <SelectContent>
              {subjects.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.code} - {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Academic Year</label>
          <Input
            type="text"
            placeholder="e.g. 2023-2024"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Semester</label>
          <Select value={semester} onValueChange={setSemester}>
            <SelectTrigger>
              <SelectValue placeholder="Select semester" />
            </SelectTrigger>
            <SelectContent>
              {SEMESTER_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          className="md:ml-4 mt-2 md:mt-0"
          onClick={() => setSearchClicked((v) => !v)}
        >
          Search
        </Button>
      </div>
      <div className="mt-8">
        <DataTable
          columns={columns}
          data={results}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
} 