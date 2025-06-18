"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SectionTable } from "@/components/section-table";
import { AddSectionDialog } from "@/app/dashboard/sections/components/add-section-dialog";
import { EditSectionDialog } from "@/app/dashboard/sections/components/edit-section-dialog";

// Define the Section type
export interface Section {
  id: string;
  curriculum: string;
  academicYear: string;
  semester: "First" | "Second" | "Summer";
  yearLevel:
    | "First Year"
    | "Second Year"
    | "Third Year"
    | "Fourth Year"
    | "Fifth Year"
    | "Graduate";
  name: string;
  status: "active" | "inactive";
}

// Sample data
const initialSections: Section[] = [
  {
    id: "SEC001",
    curriculum: "Computer Science",
    academicYear: "2023-2024",
    semester: "First",
    yearLevel: "First Year",
    name: "CS-1A",
    status: "active",
  },
  {
    id: "SEC002",
    curriculum: "Computer Science",
    academicYear: "2023-2024",
    semester: "First",
    yearLevel: "Second Year",
    name: "CS-2B",
    status: "active",
  },
  {
    id: "SEC003",
    curriculum: "Mathematics",
    academicYear: "2023-2024",
    semester: "First",
    yearLevel: "First Year",
    name: "MATH-1A",
    status: "active",
  },
  {
    id: "SEC004",
    curriculum: "Physics",
    academicYear: "2023-2024",
    semester: "Second",
    yearLevel: "Third Year",
    name: "PHYS-3C",
    status: "inactive",
  },
  {
    id: "SEC005",
    curriculum: "Engineering",
    academicYear: "2023-2024",
    semester: "Summer",
    yearLevel: "Fourth Year",
    name: "ENG-4A",
    status: "active",
  },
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
  "Sociology",
  "English",
  "History",
  "Political Science",
  "Economics",
  "Medicine",
  "Law",
];

// Sample academic years
export const academicYears = [
  "2022-2023",
  "2023-2024",
  "2024-2025",
  "2025-2026",
];

export default function SectionsPage() {
  const [sections, setSections] = useState<Section[]>(initialSections);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);

  // Function to add a new section
  const handleAddSection = (section: Omit<Section, "id">) => {
    // Generate a simple ID (in a real app, this would come from the backend)
    const newId = `SEC${String(sections.length + 1).padStart(3, "0")}`;

    const newSection: Section = {
      id: newId,
      ...section,
    };

    setSections([...sections, newSection]);
    setIsAddDialogOpen(false);
  };

  // Function to edit a section
  const handleEditSection = (updatedSection: Section) => {
    setSections(
      sections.map(section =>
        section.id === updatedSection.id ? updatedSection : section
      )
    );
    setIsEditDialogOpen(false);
    setSelectedSection(null);
  };

  // Function to toggle section status
  const handleToggleStatus = (id: string) => {
    setSections(
      sections.map(section =>
        section.id === id
          ? {
              ...section,
              status: section.status === "active" ? "inactive" : "active",
            }
          : section
      )
    );
  };

  // Function to open edit dialog
  const handleEdit = (section: Section) => {
    setSelectedSection(section);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sections</h1>
          <p className="text-muted-foreground">
            Manage your academic sections and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Section
        </Button>
      </div>

      <SectionTable
        sections={sections}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
      />

      <AddSectionDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddSection}
      />

      {selectedSection && (
        <EditSectionDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          section={selectedSection}
          onSave={handleEditSection}
        />
      )}
    </div>
  );
}
