"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AddCurriculumDialog } from "./components/add-curriculum-dialog";
import { CurriculumTable } from "@/app/dashboard/curriculum/components/curriculum-table";
import { EditCurriculumDialog } from "@/app/dashboard/curriculum/components/edit-curriculum-dialog";

// Define the Curriculum type
export interface Curriculum {
  id: string;
  program: string;
  effectivity: string;
  status: "active" | "inactive";
}

// Sample data
const initialCurricula: Curriculum[] = [
  {
    id: "CUR001",
    program: "Computer Science",
    effectivity: "2023-2024",
    status: "active",
  },
  {
    id: "CUR002",
    program: "Master of Business Administration",
    effectivity: "2022-2023",
    status: "active",
  },
  {
    id: "CUR003",
    program: "Medicine",
    effectivity: "2023-2024",
    status: "active",
  },
  {
    id: "CUR004",
    program: "Juris Doctor",
    effectivity: "2021-2022",
    status: "inactive",
  },
  {
    id: "CUR005",
    program: "Psychology",
    effectivity: "2022-2023",
    status: "active",
  },
];

export default function CurriculumPage() {
  const [curricula, setCurricula] = useState<Curriculum[]>(initialCurricula);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedCurriculum, setSelectedCurriculum] =
    useState<Curriculum | null>(null);

  // Function to add a new curriculum
  const handleAddCurriculum = (curriculum: Omit<Curriculum, "id">) => {
    // Generate a simple ID (in a real app, this would come from the backend)
    const newId = `CUR${String(curricula.length + 1).padStart(3, "0")}`;

    const newCurriculum: Curriculum = {
      id: newId,
      ...curriculum,
    };

    setCurricula([...curricula, newCurriculum]);
    setIsAddDialogOpen(false);
  };

  // Function to edit a curriculum
  const handleEditCurriculum = (updatedCurriculum: Curriculum) => {
    setCurricula(
      curricula.map((curriculum) =>
        curriculum.id === updatedCurriculum.id ? updatedCurriculum : curriculum
      )
    );
    setIsEditDialogOpen(false);
    setSelectedCurriculum(null);
  };

  // Function to toggle curriculum status
  const handleToggleStatus = (id: string) => {
    setCurricula(
      curricula.map((curriculum) =>
        curriculum.id === id
          ? {
              ...curriculum,
              status: curriculum.status === "active" ? "inactive" : "active",
            }
          : curriculum
      )
    );
  };

  // Function to open edit dialog
  const handleEdit = (curriculum: Curriculum) => {
    setSelectedCurriculum(curriculum);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Curriculum</h1>
          <p className="text-muted-foreground">
            Manage your academic curricula and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Curriculum
        </Button>
      </div>

      <CurriculumTable
        curricula={curricula}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
      />

      <AddCurriculumDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddCurriculum}
      />

      {selectedCurriculum && (
        <EditCurriculumDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          curriculum={selectedCurriculum}
          onSave={handleEditCurriculum}
        />
      )}
    </div>
  );
}
