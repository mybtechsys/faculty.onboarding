"use client";

import { useState, useEffect } from "react";
import { Plus, Search } from "lucide-react";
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
import { InstituteTable } from "@/app/dashboard/institutes/components/institute-table";
import { AddInstituteDialog } from "@/app/dashboard/institutes/components/add-institute-dialog";
import { EditInstituteDialog } from "@/app/dashboard/institutes/components/edit-institute-dialog";
import { instituteService } from "@/lib/services/instituteService";

// Define the Institute type
export interface Institute {
  id: string;
  shortName: string;
  name: string;
  location: string;
  status: "active" | "inactive";
}

export default function InstitutesPage() {
  const [institutes, setInstitutes] = useState<Institute[]>([]);
  const [filteredInstitutes, setFilteredInstitutes] = useState<Institute[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedInstitute, setSelectedInstitute] = useState<Institute | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  // Fetch institutes on component mount
  useEffect(() => {
    fetchInstitutes();
  }, []);

  // Filter institutes when search query or status filter changes
  useEffect(() => {
    let filtered = institutes;
    
    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(institute => institute.status === statusFilter);
    }
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        institute =>
          institute.name.toLowerCase().includes(query) ||
          institute.shortName.toLowerCase().includes(query) ||
          institute.location.toLowerCase().includes(query)
      );
    }
    
    setFilteredInstitutes(filtered);
  }, [institutes, searchQuery, statusFilter]);

  // Function to fetch institutes
  const fetchInstitutes = async () => {
    try {
      setIsLoading(true);
      const data = await instituteService.getAll();
      setInstitutes(data);
    } catch (error) {
      toast.error("Failed to fetch institutes");
      console.error("Error fetching institutes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Function to add a new institute
  const handleAddInstitute = async (institute: Omit<Institute, "id">) => {
    try {
      const newInstitute = await instituteService.create(institute);
    setInstitutes([...institutes, newInstitute]);
    setIsAddDialogOpen(false);
      toast.success("Institute added successfully");
    } catch (error) {
      toast.error("Failed to add institute");
      console.error("Error adding institute:", error);
    }
  };

  // Function to edit an institute
  const handleEditInstitute = async (updatedInstitute: Institute) => {
    try {
      const result = await instituteService.update(updatedInstitute.id, updatedInstitute);
    setInstitutes(
      institutes.map(institute =>
          institute.id === result.id ? result : institute
      )
    );
    setIsEditDialogOpen(false);
    setSelectedInstitute(null);
      toast.success("Institute updated successfully");
    } catch (error) {
      toast.error("Failed to update institute");
      console.error("Error updating institute:", error);
    }
  };

  // Function to toggle institute status
  const handleToggleStatus = async (id: string) => {
    try {
      const updatedInstitute = await instituteService.toggleStatus(id);
    setInstitutes(
      institutes.map(institute =>
          institute.id === id ? updatedInstitute : institute
        )
      );
      toast.success("Institute status updated");
    } catch (error) {
      toast.error("Failed to update institute status");
      console.error("Error toggling institute status:", error);
    }
  };

  // Function to open edit dialog
  const handleEdit = (institute: Institute) => {
    setSelectedInstitute(institute);
    setIsEditDialogOpen(true);
  };

  // Function to delete an institute
  const handleDeleteInstitute = async (id: string) => {
    try {
      await instituteService.delete(id);
      setInstitutes(institutes.filter(institute => institute.id !== id));
      toast.success("Institute deleted successfully");
    } catch (error) {
      toast.error("Failed to delete institute");
      console.error("Error deleting institute:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Institutes</h1>
          <p className="text-muted-foreground">
            Manage your educational institutes and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Institute
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search institutes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(value: "all" | "active" | "inactive") => setStatusFilter(value)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <InstituteTable
        institutes={filteredInstitutes}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDeleteInstitute}
        isLoading={isLoading}
      />

      <AddInstituteDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddInstitute}
      />

      {selectedInstitute && (
        <EditInstituteDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          institute={selectedInstitute}
          onSave={handleEditInstitute}
        />
      )}
    </div>
  );
}
