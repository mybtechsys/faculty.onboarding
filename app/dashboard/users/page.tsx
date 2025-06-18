"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { UserTable } from "@/app/dashboard/users/components/user-table";
import { AddUserDialog } from "@/app/dashboard/users/components/add-user-dialog";
import { EditUserDialog } from "@/app/dashboard/users/components/edit-user-dialog";

// Define the User type
export interface User {
  id: string;
  code: string;
  name: string;
  position: string;
  institute: string;
  status: "active" | "inactive";
}

// Sample data
const initialUsers: User[] = [
  {
    id: "USR001",
    code: "ADMIN001",
    name: "John Smith",
    position: "System Administrator",
    institute: "Information Technology Department",
    status: "active",
  },
  {
    id: "USR002",
    code: "PROF001",
    name: "Sarah Johnson",
    position: "Professor",
    institute: "Department of Computer Science",
    status: "active",
  },
  {
    id: "USR003",
    code: "STAFF001",
    name: "Michael Brown",
    position: "Staff",
    institute: "Department of Mathematics",
    status: "active",
  },
  {
    id: "USR004",
    code: "DEAN001",
    name: "Emily Davis",
    position: "Dean",
    institute: "College of Engineering",
    status: "inactive",
  },
  {
    id: "USR005",
    code: "PROF002",
    name: "Robert Wilson",
    position: "Professor",
    institute: "Department of Physics",
    status: "active",
  },
];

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
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Function to add a new user
  const handleAddUser = (user: Omit<User, "id">) => {
    // Generate a simple ID (in a real app, this would come from the backend)
    const newId = `USR${String(users.length + 1).padStart(3, "0")}`;

    const newUser: User = {
      id: newId,
      ...user,
    };

    setUsers([...users, newUser]);
    setIsAddDialogOpen(false);
  };

  // Function to edit a user
  const handleEditUser = (updatedUser: User) => {
    setUsers(
      users.map(user => (user.id === updatedUser.id ? updatedUser : user))
    );
    setIsEditDialogOpen(false);
    setSelectedUser(null);
  };

  // Function to toggle user status
  const handleToggleStatus = (id: string) => {
    setUsers(
      users.map(user =>
        user.id === id
          ? {
              ...user,
              status: user.status === "active" ? "inactive" : "active",
            }
          : user
      )
    );
  };

  // Function to open edit dialog
  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setIsEditDialogOpen(true);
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

      <UserTable
        users={users}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
      />

      <AddUserDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddUser}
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
