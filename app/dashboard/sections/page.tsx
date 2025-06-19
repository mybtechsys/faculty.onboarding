"use client";

import { useState, useMemo } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SectionTable } from "@/components/section-table";
import { AddSectionDialog } from "@/app/dashboard/sections/components/add-section-dialog";
import { EditSectionDialog } from "@/app/dashboard/sections/components/edit-section-dialog";
import { useSections, useCreateSection, useUpdateSection, useDeleteSection } from "./hooks/use-sections";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  const { data: sections = [], isLoading, isError } = useSections();
  const createSection = useCreateSection();
  const updateSection = useUpdateSection();
  const deleteSection = useDeleteSection();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");

  // Filter and search logic
  const filteredSections = useMemo(() => {
    return sections.filter(section => {
      const matchesSearch =
        (section.name?.toLowerCase() ?? "").includes(search.toLowerCase()) ||
        (section.curriculum?.toLowerCase() ?? "").includes(search.toLowerCase()) ||
        (section.academicYear?.toLowerCase() ?? "").includes(search.toLowerCase());
      const matchesFilter = filter ? section.curriculum === filter : true;
      return matchesSearch && matchesFilter;
    });
  }, [sections, search, filter]);

  // Function to add a new section
  const handleAddSection = (section: Omit<Section, "id">) => {
    createSection.mutate(section);
    setIsAddDialogOpen(false);
  };

  // Function to edit a section
  const handleEditSection = (updatedSection: Section) => {
    updateSection.mutate(updatedSection);
    setIsEditDialogOpen(false);
    setSelectedSection(null);
  };

  // Function to delete a section
  const handleDeleteSection = (id: string) => {
    deleteSection.mutate(id);
  };

  // Function to open edit dialog
  const handleEdit = (section: Section) => {
    setSelectedSection(section);
    setIsEditDialogOpen(true);
  };

  // Function to toggle section status (placeholder)
  const handleToggleStatus = (id: string) => {
    // TODO: Implement API call
  };

  if (isLoading) {
    return <div>Loading sections...</div>;
  }

  if (isError) {
    return <div>Failed to load sections.</div>;
  }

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
      <div className="flex gap-4 items-center mb-2">
        <Input
          type="text"
          placeholder="Search by name, curriculum, or year..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-64"
        />
        <Select value={filter || undefined} onValueChange={v => setFilter(v || "")}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="All Curricula" />
          </SelectTrigger>
          <SelectContent>
            {curricula.map(c => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <SectionTable
        sections={filteredSections}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDeleteSection}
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
