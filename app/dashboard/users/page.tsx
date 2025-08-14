"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { UserTable } from "./components/user-table";
import { AddUserDialog } from "./components/add-user-dialog";
import { EditUserDialog } from "./components/edit-user-dialog";
import {
  useUsersPaginated,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
  useToggleUserStatus,
} from "./hooks/use-users";
import type { UserData, CreateUserRequest } from "./data/schema";
import type { PaginationParams } from "@/lib/types/pagination";

export default function UsersPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  
  // Pagination state
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });

  // React Query hooks
  const { 
    data: paginatedData, 
    isLoading, 
    error 
  } = useUsersPaginated(paginationParams);
  
  const users = paginatedData?.content || [];
  const totalElements = paginatedData?.totalElements || 0;
  const totalPages = paginatedData?.totalPages || 0;
  const currentPage = paginatedData?.number || 0;
  
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const deleteUserMutation = useDeleteUser();
  const toggleStatusMutation = useToggleUserStatus();

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch users");
      console.error("Error fetching users:", error);
    }
  }, [error]);

  // Function to add a new user
  const handleAddUser = async (user: CreateUserRequest) => {
    try {
      await createUserMutation.mutateAsync(user);
      setIsAddDialogOpen(false);
      toast.success("User created successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to create user";
      toast.error(errorMessage);
      console.error("Error creating user:", error);
      // Don't close dialog on error so user can try again
    }
  };

  // Function to edit a user
  const handleEditUser = async (updatedUser: UserData) => {
    try {
      await updateUserMutation.mutateAsync({
        id: updatedUser.id,
        data: updatedUser,
      });
      setIsEditDialogOpen(false);
      setSelectedUser(null);
      toast.success("User updated successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to update user";
      toast.error(errorMessage);
      console.error("Error updating user:", error);
    }
  };

  // Function to toggle user status
  const handleToggleStatus = (id: string) => {
    // StatusSwitch component handles the mutation and toasts
    toggleStatusMutation.mutate(id);
  };

  // Function to open edit dialog
  const handleEdit = (user: UserData) => {
    setSelectedUser(user);
    setIsEditDialogOpen(true);
  };

  // Function to delete a user
  const handleDeleteUser = async (id: string) => {
    try {
      await deleteUserMutation.mutateAsync(id);
      toast.success("User deleted successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to delete user";
      toast.error(errorMessage);
      console.error("Error deleting user:", error);
    }
  };

  // Function to view user details
  const handleView = (user: UserData) => {
    toast.info(`Viewing ${user.username} details`);
  };
  
  // Pagination handlers
  const handlePageChange = (page: number) => {
    setPaginationParams((prev) => ({ ...prev, page }));
  };

  const handlePageSizeChange = (size: number) => {
    setPaginationParams((prev) => ({ ...prev, size, page: 0 }));
  };

  const handleSortChange = (sortBy: string, sortDirection: "ASC" | "DESC") => {
    setPaginationParams((prev) => ({ ...prev, sortBy, sortDirection, page: 0 }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            User Management
          </h1>
          <p className="text-muted-foreground">
            Manage system users and their access levels
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add User
        </Button>
      </div>

      <UserTable
        users={users}
        onView={handleView}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDeleteUser}
        isLoading={isLoading}
        pagination={{
          currentPage,
          totalPages,
          totalElements,
          pageSize: paginationParams.size,
          onPageChange: handlePageChange,
          onPageSizeChange: handlePageSizeChange,
        }}
        onSortChange={handleSortChange}
      />

      <AddUserDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddUser}
        isLoading={createUserMutation.isPending}
      />

      {selectedUser && (
        <EditUserDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          user={selectedUser}
          onSave={handleEditUser}
          isLoading={updateUserMutation.isPending}
        />
      )}
    </div>
  );
}