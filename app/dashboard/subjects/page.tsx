"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Filter } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SubjectTable } from "@/app/dashboard/subjects/components/subject-table";
import { AddSubjectDialog } from "@/app/dashboard/subjects/components/add-subject-dialog";
import { EditSubjectDialog } from "@/app/dashboard/subjects/components/edit-subject-dialog";
import { toast } from "sonner";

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

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [filteredSubjects, setFilteredSubjects] = useState<Subject[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  // Fetch subjects on component mount
  useEffect(() => {
    fetchSubjects();
  }, []);

  // Apply filters and search when subjects, searchQuery, or statusFilter changes
  useEffect(() => {
    let filtered = [...subjects];

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(subject => subject.status === statusFilter);
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        subject =>
          subject.code.toLowerCase().includes(query) ||
          subject.name.toLowerCase().includes(query) ||
          subject.description.toLowerCase().includes(query)
      );
    }

    setFilteredSubjects(filtered);
  }, [subjects, searchQuery, statusFilter]);

  const fetchSubjects = async () => {
    try {
      const response = await fetch("/api/subjects");
      if (!response.ok) throw new Error("Failed to fetch subjects");
      const data = await response.json();
      setSubjects(data);
    } catch (error) {
      toast.error("Failed to load subjects");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Function to add a new subject
  const handleAddSubject = async (subject: Omit<Subject, "id">) => {
    try {
      const response = await fetch("/api/subjects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(subject),
      });

      if (!response.ok) throw new Error("Failed to add subject");
      
      const newSubject = await response.json();
      setSubjects([...subjects, newSubject]);
      setIsAddDialogOpen(false);
      toast.success("Subject added successfully");
    } catch (error) {
      toast.error("Failed to add subject");
      console.error(error);
    }
  };

  // Function to edit a subject
  const handleEditSubject = async (updatedSubject: Subject) => {
    try {
      const response = await fetch(`/api/subjects`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedSubject),
      });

      if (!response.ok) throw new Error("Failed to update subject");
      
      const updated = await response.json();
      setSubjects(
        subjects.map(subject =>
          subject.id === updated.id ? updated : subject
        )
      );
      setIsEditDialogOpen(false);
      setSelectedSubject(null);
      toast.success("Subject updated successfully");
    } catch (error) {
      toast.error("Failed to update subject");
      console.error(error);
    }
  };

  // Function to toggle subject status
  const handleToggleStatus = async (id: string) => {
    try {
      const subject = subjects.find(s => s.id === id);
      if (!subject) throw new Error("Subject not found");

      const updatedSubject = {
        ...subject,
        status: subject.status === "active" ? "inactive" : "active",
      };

      const response = await fetch("/api/subjects", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedSubject),
      });

      if (!response.ok) throw new Error("Failed to update subject status");
      
      const updated = await response.json();
      setSubjects(
        subjects.map(subject =>
          subject.id === updated.id ? updated : subject
        )
      );
      toast.success("Subject status updated successfully");
    } catch (error) {
      toast.error("Failed to update subject status");
      console.error(error);
    }
  };

  // Function to delete a subject
  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/subjects?id=${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete subject");
      
      setSubjects(subjects.filter(subject => subject.id !== id));
      toast.success("Subject deleted successfully");
    } catch (error) {
      toast.error("Failed to delete subject");
      console.error(error);
    }
  };

  // Function to open edit dialog
  const handleEdit = (subject: Subject) => {
    setSelectedSubject(subject);
    setIsEditDialogOpen(true);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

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

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search subjects..."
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

      <SubjectTable
        subjects={filteredSubjects}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDelete}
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
