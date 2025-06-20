"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Filter } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProgramTable } from "@/app/dashboard/programs/components/program-table";
import { AddProgramDialog } from "@/app/dashboard/programs/components/add-program-dialog";
import { EditProgramDialog } from "@/app/dashboard/programs/components/edit-program-dialog";
import { programService } from "@/lib/services/programService";
import { Program } from "@/lib/types";

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [filteredPrograms, setFilteredPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");

  // Fetch programs on component mount
  useEffect(() => {
    fetchPrograms();
  }, []);

  // Filter and search programs whenever programs, searchQuery, or statusFilter changes
  useEffect(() => {
    let result = programs;

    // Apply status filter
    if (statusFilter !== "all") {
      result = result.filter((program) => program.status === statusFilter);
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (program) =>
          program.name.toLowerCase().includes(query) ||
          program.shortName.toLowerCase().includes(query) ||
          program.office.toLowerCase().includes(query) ||
          program.focalPerson.toLowerCase().includes(query)
      );
    }

    setFilteredPrograms(result);
  }, [programs, searchQuery, statusFilter]);

  // Function to fetch programs
  const fetchPrograms = async () => {
    try {
      setIsLoading(true);
      const data = await programService.getAll();
      setPrograms(data);
    } catch (error) {
      toast.error("Failed to fetch programs");
      console.error("Error fetching programs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Function to add a new program
  const handleAddProgram = async (program: Omit<Program, "id">) => {
    try {
      const newProgram = await programService.create(program);
      setPrograms([...programs, newProgram]);
      setIsAddDialogOpen(false);
      toast.success("Program added successfully");
    } catch (error) {
      toast.error("Failed to add program");
      console.error("Error adding program:", error);
    }
  };

  // Function to edit a program
  const handleEditProgram = async (updatedProgram: Program) => {
    try {
      const result = await programService.update(
        updatedProgram.id,
        updatedProgram
      );
      setPrograms(
        programs.map((program) => (program.id === result.id ? result : program))
      );
      setIsEditDialogOpen(false);
      setSelectedProgram(null);
      toast.success("Program updated successfully");
    } catch (error) {
      toast.error("Failed to update program");
      console.error("Error updating program:", error);
    }
  };

  // Function to delete a program
  const handleDeleteProgram = async (id: string) => {
    try {
      await programService.delete(id);
      setPrograms(programs.filter((program) => program.id !== id));
      toast.success("Program deleted successfully");
    } catch (error) {
      toast.error("Failed to delete program");
      console.error("Error deleting program:", error);
    }
  };

  // Function to toggle program status
  const handleToggleStatus = async (id: string) => {
    try {
      const updatedProgram = await programService.toggleStatus(id);
      setPrograms(
        programs.map((program) =>
          program.id === id ? updatedProgram : program
        )
      );
      toast.success("Program status updated successfully");
    } catch (error) {
      toast.error("Failed to update program status");
      console.error("Error toggling program status:", error);
    }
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

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search programs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(value: "all" | "active" | "inactive") =>
            setStatusFilter(value)
          }
        >
          <SelectTrigger className="w-[180px]">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ProgramTable
        programs={filteredPrograms}
        onEdit={handleEdit}
        onDelete={handleDeleteProgram}
        onToggleStatus={handleToggleStatus}
        isLoading={isLoading}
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
