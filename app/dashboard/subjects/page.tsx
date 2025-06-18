"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SubjectTable } from "@/app/dashboard/subjects/components/subject-table";
import { AddSubjectDialog } from "@/app/dashboard/subjects/components/add-subject-dialog";
import { EditSubjectDialog } from "@/app/dashboard/subjects/components/edit-subject-dialog";

// Define the Subject type
export interface Subject {
  id: string;
  code: string;
  name: string;
  description: string;
  units: number;
  lec: number;
  lab: number;
  prep: number;
  status: "active" | "inactive";
}

// Sample data
const initialSubjects: Subject[] = [
  {
    id: "SUB001",
    code: "CS101",
    name: "Introduction to Computer Science",
    description: "Fundamental concepts of computer science and programming",
    units: 3,
    lec: 3,
    lab: 0,
    prep: 6,
    status: "active",
  },
  {
    id: "SUB002",
    code: "MATH201",
    name: "Calculus I",
    description:
      "Limits, derivatives, and integrals of algebraic and transcendental functions",
    units: 4,
    lec: 4,
    lab: 0,
    prep: 8,
    status: "active",
  },
  {
    id: "SUB003",
    code: "PHYS101",
    name: "Physics for Scientists and Engineers",
    description:
      "Mechanics, kinematics, dynamics, energy, momentum, and related topics",
    units: 4,
    lec: 3,
    lab: 3,
    prep: 6,
    status: "active",
  },
  {
    id: "SUB004",
    code: "BIO150",
    name: "Introduction to Biology",
    description: "Cell structure, genetics, evolution, and biological systems",
    units: 3,
    lec: 2,
    lab: 3,
    prep: 4,
    status: "inactive",
  },
  {
    id: "SUB005",
    code: "CHEM101",
    name: "General Chemistry",
    description:
      "Atomic structure, chemical bonding, stoichiometry, and states of matter",
    units: 4,
    lec: 3,
    lab: 3,
    prep: 6,
    status: "active",
  },
];

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  // Function to add a new subject
  const handleAddSubject = (subject: Omit<Subject, "id">) => {
    // Generate a simple ID (in a real app, this would come from the backend)
    const newId = `SUB${String(subjects.length + 1).padStart(3, "0")}`;

    const newSubject: Subject = {
      id: newId,
      ...subject,
    };

    setSubjects([...subjects, newSubject]);
    setIsAddDialogOpen(false);
  };

  // Function to edit a subject
  const handleEditSubject = (updatedSubject: Subject) => {
    setSubjects(
      subjects.map(subject =>
        subject.id === updatedSubject.id ? updatedSubject : subject
      )
    );
    setIsEditDialogOpen(false);
    setSelectedSubject(null);
  };

  // Function to toggle subject status
  const handleToggleStatus = (id: string) => {
    setSubjects(
      subjects.map(subject =>
        subject.id === id
          ? {
              ...subject,
              status: subject.status === "active" ? "inactive" : "active",
            }
          : subject
      )
    );
  };

  // Function to open edit dialog
  const handleEdit = (subject: Subject) => {
    setSelectedSubject(subject);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Subjects</h1>
          <p className="text-muted-foreground">
            Manage your academic subjects and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Subject
        </Button>
      </div>

      <SubjectTable
        subjects={subjects}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
      />

      <AddSubjectDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddSubject}
      />

      {selectedSubject && (
        <EditSubjectDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          subject={selectedSubject}
          onSave={handleEditSubject}
        />
      )}
    </div>
  );
}
