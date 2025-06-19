"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { UserTable } from "@/app/dashboard/users/components/user-table";
import { AddUserDialog } from "@/app/dashboard/users/components/add-user-dialog";
import { EditUserDialog } from "@/app/dashboard/users/components/edit-user-dialog";
import { useUsers, useDeleteUser } from "./hooks/use-users";
import { toast } from "sonner";

// Define the User type
export interface User {
  id: string;
  code: string;
  name: string;
  position: string;
  institute: string;
  status: "active" | "inactive";
}

// Sample positions for dropdown
export const positions = [
  "System Administrator",
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "Lecturer",
  "Dean",
  "Department Chair",
  "Staff",
  "Research Assistant",
  "Teaching Assistant",
  "Registrar",
  "Librarian",
  "Counselor",
  "IT Support",
  "Administrative Assistant",
];

// Sample institutes for dropdown
export const institutes = [
  "Information Technology Department",
  "Department of Computer Science",
  "Department of Mathematics",
  "Department of Physics",
  "Department of Chemistry",
  "Department of Biology",
  "College of Engineering",
  "College of Arts and Sciences",
  "College of Business Administration",
  "College of Education",
  "College of Medicine",
  "College of Law",
  "School of Architecture",
  "School of Nursing",
  "Graduate School",
];

export default function UsersPage() {
  const { data: users = [], isLoading, error } = useUsers();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { mutateAsync: deleteUser, isPending: isDeleting } = useDeleteUser();

  // Function to add a new user (to be implemented with API)
  // const handleAddUser = (user: Omit<User, "id">) => {
  //   // TODO: Implement API call
  // };

  // Function to edit a user (to be implemented with API)
  const handleEditUser = (updatedUser: User) => {
    // TODO: Implement API call
    setSelectedUser(updatedUser);
    setIsEditDialogOpen(false);
  };

  // Function to toggle user status (to be implemented with API)
  // const handleToggleStatus = (id: string) => {
  //   // TODO: Implement API call
  // };

  // Function to open edit dialog
  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setIsEditDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    try {
      await deleteUser(id);
      toast.success("User deleted successfully");
    } catch (e) {
      toast.error("Failed to delete user");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground">
            Manage system users and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add User
        </Button>
      </div>

      {isLoading ? (
        <div>Loading users...</div>
      ) : error ? (
        <div className="text-red-500">Failed to load users.</div>
      ) : (
        <UserTable
          users={users}
          onEdit={handleEdit}
          onToggleStatus={() => {}}
          onDelete={handleDelete}
          search={search}
          statusFilter={statusFilter}
          onSearchChange={setSearch}
          onStatusFilterChange={setStatusFilter}
        />
      )}

      <AddUserDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />

      {selectedUser && (
        <EditUserDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          user={selectedUser}
          onSave={handleEditUser}
        />
      )}
    </div>
  );
}
