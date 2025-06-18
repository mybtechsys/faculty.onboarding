"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ProgramTable } from "@/app/dashboard/programs/components/program-table";
import { AddProgramDialog } from "@/app/dashboard/programs/components/add-program-dialog";
import { EditProgramDialog } from "@/app/dashboard/programs/components/edit-program-dialog";

// Define the Program type
export interface Program {
  id: string;
  office: string;
  shortName: string;
  name: string;
  status: "active" | "inactive";
  focalPerson: string;
}

// Sample data
const initialPrograms: Program[] = [
  {
    id: "PRG001",
    office: "Engineering Department",
    shortName: "CS",
    name: "Computer Science",
    status: "active",
    focalPerson: "Dr. Alan Turing",
  },
  {
    id: "PRG002",
    office: "Business School",
    shortName: "MBA",
    name: "Master of Business Administration",
    status: "active",
    focalPerson: "Dr. Peter Drucker",
  },
  {
    id: "PRG003",
    office: "Medical School",
    shortName: "MED",
    name: "Medicine",
    status: "active",
    focalPerson: "Dr. Elizabeth Blackwell",
  },
  {
    id: "PRG004",
    office: "Law School",
    shortName: "LAW",
    name: "Juris Doctor",
    status: "inactive",
    focalPerson: "Dr. Ruth Bader Ginsburg",
  },
  {
    id: "PRG005",
    office: "Arts & Sciences",
    shortName: "PSYCH",
    name: "Psychology",
    status: "active",
    focalPerson: "Dr. Carl Jung",
  },
];

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<Program[]>(initialPrograms);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);

  // Function to add a new program
  const handleAddProgram = (program: Omit<Program, "id">) => {
    // Generate a simple ID (in a real app, this would come from the backend)
    const newId = `PRG${String(programs.length + 1).padStart(3, "0")}`;

    const newProgram: Program = {
      id: newId,
      ...program,
    };

    setPrograms([...programs, newProgram]);
    setIsAddDialogOpen(false);
  };

  // Function to edit a program
  const handleEditProgram = (updatedProgram: Program) => {
    setPrograms(
      programs.map(program =>
        program.id === updatedProgram.id ? updatedProgram : program
      )
    );
    setIsEditDialogOpen(false);
    setSelectedProgram(null);
  };

  // Function to toggle program status
  const handleToggleStatus = (id: string) => {
    setPrograms(
      programs.map(program =>
        program.id === id
          ? {
              ...program,
              status: program.status === "active" ? "inactive" : "active",
            }
          : program
      )
    );
  };

  // Function to open edit dialog
  const handleEdit = (program: Program) => {
    setSelectedProgram(program);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Programs</h1>
          <p className="text-muted-foreground">
            Manage your academic programs and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Program
        </Button>
      </div>

      <ProgramTable
        programs={programs}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
      />

      <AddProgramDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddProgram}
      />

      {selectedProgram && (
        <EditProgramDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          program={selectedProgram}
          onSave={handleEditProgram}
        />
      )}
    </div>
  );
}
