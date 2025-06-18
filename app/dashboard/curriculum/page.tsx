"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AddCurriculumDialog } from "./components/add-curriculum-dialog";
import { CurriculumTable } from "@/app/dashboard/curriculum/components/curriculum-table";
import { EditCurriculumDialog } from "@/app/dashboard/curriculum/components/edit-curriculum-dialog";
import { toast } from "sonner";

// Define the Curriculum type
export interface Curriculum {
  id: string;
  program: string;
  effectivity: string;
  status: "active" | "inactive";
}

export default function CurriculumPage() {
  const [curricula, setCurricula] = useState<Curriculum[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedCurriculum, setSelectedCurriculum] = useState<Curriculum | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch curricula on component mount
  useEffect(() => {
    fetchCurricula();
  }, []);

  const fetchCurricula = async () => {
    try {
      const response = await fetch("/api/curriculum");
      if (!response.ok) throw new Error("Failed to fetch curricula");
      const data = await response.json();
      setCurricula(data);
    } catch (error) {
      toast.error("Failed to load curricula");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Function to add a new curriculum
  const handleAddCurriculum = async (curriculum: Omit<Curriculum, "id">) => {
    try {
      const response = await fetch("/api/curriculum", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(curriculum),
      });

      if (!response.ok) throw new Error("Failed to add curriculum");
      
      const newCurriculum = await response.json();
      setCurricula([...curricula, newCurriculum]);
      setIsAddDialogOpen(false);
      toast.success("Curriculum added successfully");
    } catch (error) {
      toast.error("Failed to add curriculum");
      console.error(error);
    }
  };

  // Function to edit a curriculum
  const handleEditCurriculum = async (updatedCurriculum: Curriculum) => {
    try {
      const response = await fetch("/api/curriculum", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedCurriculum),
      });

      if (!response.ok) throw new Error("Failed to update curriculum");
      
      const updated = await response.json();
      setCurricula(
        curricula.map((curriculum) =>
          curriculum.id === updated.id ? updated : curriculum
        )
      );
      setIsEditDialogOpen(false);
      setSelectedCurriculum(null);
      toast.success("Curriculum updated successfully");
    } catch (error) {
      toast.error("Failed to update curriculum");
      console.error(error);
    }
  };

  // Function to toggle curriculum status
  const handleToggleStatus = async (id: string) => {
    try {
      const curriculum = curricula.find((c) => c.id === id);
      if (!curriculum) throw new Error("Curriculum not found");

      const updatedCurriculum = {
        ...curriculum,
        status: curriculum.status === "active" ? "inactive" : "active",
      };

      const response = await fetch("/api/curriculum", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedCurriculum),
      });

      if (!response.ok) throw new Error("Failed to update curriculum status");
      
      const updated = await response.json();
      setCurricula(
        curricula.map((curriculum) =>
          curriculum.id === updated.id ? updated : curriculum
        )
      );
      toast.success("Curriculum status updated successfully");
    } catch (error) {
      toast.error("Failed to update curriculum status");
      console.error(error);
    }
  };

  // Function to open edit dialog
  const handleEdit = (curriculum: Curriculum) => {
    setSelectedCurriculum(curriculum);
    setIsEditDialogOpen(true);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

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
