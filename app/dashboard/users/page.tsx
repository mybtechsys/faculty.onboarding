"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/use-debounce";

import { Button } from "@/components/ui/button";
import { UserTable } from "./components/user-table";
import { AddUserDialog } from "./components/add-user-dialog";
import { EditUsernameDialog } from "./components/edit-username-dialog";
import { UserTypeSelectionDialog } from "./components/user-type-selection-dialog";
import { AddFacultyDialog } from "./components/add-faculty-dialog";
import {
  useUsersPaginated,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
  useToggleUserStatus,
  useUpdateUserStatus,
} from "./hooks/use-users";
import type { UserData } from "./data/schema";

export default function UsersPage() {
  const [isSelectionDialogOpen, setIsSelectionDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAddFacultyDialogOpen, setIsAddFacultyDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);

  // Pagination state
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  // Debounce the search query to avoid too many API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // React Query hooks - using paginated version
  const {
    data: paginatedData,
    isLoading,
    error,
  } = useUsersPaginated({
    page,
    size: pageSize,
    sortBy,
    sortDirection,
    filters: {
      ...filters,
      ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
    },
  });
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const deleteUserMutation = useDeleteUser();
  const toggleStatusMutation = useToggleUserStatus();
  const updateStatusMutation = useUpdateUserStatus();

  // Extract users array from paginatedData
  const users: UserData[] = Array.isArray(paginatedData?.content)
    ? paginatedData.content as UserData[]
    : [];

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch users");
      console.error("Error fetching users:", error);
    }
  }, [error]);

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPage(0); // Reset to first page when changing page size
  };

  const handleSortChange = (sortBy: string, sortDirection: "ASC" | "DESC") => {
    setSortBy(sortBy);
    setSortDirection(sortDirection);
  };

  const handleFilterChange = (filters: Record<string, string[]>) => {
    setFilters(filters);
    setPage(0); // Reset to first page when filtering
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    // Don't reset page immediately - let the debounced effect handle it
  };
  
  // Reset to first page when debounced search actually changes
  useEffect(() => {
    if (debouncedSearchQuery !== undefined) {
      setPage(0);
    }
  }, [debouncedSearchQuery]);

  // Function to add a new user
  const handleAddUser = async (user: any) => {
    try {
      await createUserMutation.mutateAsync(user);
      setIsAddDialogOpen(false);
      toast.success("User added successfully");
      // Form will be reset when dialog closes and reopens
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to add user";
      toast.error(errorMessage);
      console.error("Error adding user:", error);
      // Don't close dialog on error so user can try again
    }
  };

  // Function to edit user (username and name)
  const handleEditUser = async (updatedUser: any) => {
    try {
      const updateData: any = {
        username: updatedUser.username,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
      };

      await updateUserMutation.mutateAsync({
        id: updatedUser.id,
        data: updateData,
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
  // Function to update user status to a specific value
  const handleStatusUpdate = (id: string, newStatus: string) => {
    console.log('handleStatusUpdate called with:', { id, newStatus });
    
    toast.promise(
      updateStatusMutation.mutateAsync({ id, status: newStatus }),
      {
        loading: `Updating status to ${newStatus.toLowerCase()}...`,
        success: `User status updated to ${newStatus.toLowerCase()}`,
        error: (error: any) => {
          const errorMessage = error.message || "Failed to update user status";
          console.error("Error updating user status:", error);
          return errorMessage;
        }
      }
    );
  };

  // Legacy function for backwards compatibility (simple toggle)
  const handleToggleStatus = (id: string) => {
    console.log('handleToggleStatus called with id:', id);
    
    toast.promise(
      toggleStatusMutation.mutateAsync(id),
      {
        loading: "Toggling user status...",
        success: "User status toggled successfully",
        error: (error: any) => {
          const errorMessage = error.message || "Failed to toggle user status";
          console.error("Error toggling user status:", error);
          return errorMessage;
        }
      }
    );
  };

  // Function to open edit dialog
  const handleEdit = (user: UserData) => {
    setSelectedUser(user);
    setIsEditDialogOpen(true);
  };

  // Function to delete a user
  const handleDeleteUser = async (id: string) => {
    toast.promise(
      deleteUserMutation.mutateAsync(id),
      {
        loading: "Deleting user...",
        success: "User deleted successfully",
        error: (error: any) => {
          const errorMessage = error.message || "Failed to delete user";
          console.error("Error deleting user:", error);
          return errorMessage;
        }
      }
    );
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Users</h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Manage system users and their access levels.
          </p>
        </div>
      </div>

      <UserTable
        data={paginatedData}
        loading={isLoading}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onSortChange={handleSortChange}
        onFilterChange={handleFilterChange}
        onSearchChange={handleSearchChange}
        filters={filters}
        searchQuery={searchQuery}
        isSearching={searchQuery !== debouncedSearchQuery}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        onStatusUpdate={handleStatusUpdate}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDeleteUser}
      />

      <UserTypeSelectionDialog
        open={isSelectionDialogOpen}
        onOpenChange={setIsSelectionDialogOpen}
        onSelectFaculty={() => {
          setIsSelectionDialogOpen(false);
          setIsAddFacultyDialogOpen(true);
        }}
        onSelectUser={() => {
          setIsSelectionDialogOpen(false);
          setIsAddDialogOpen(true);
        }}
      />

      <AddFacultyDialog
        open={isAddFacultyDialogOpen}
        onOpenChange={setIsAddFacultyDialogOpen}
        onSuccess={() => {
          // Refresh the users list after creating faculty
          // The faculty creation will automatically create a user account
        }}
      />

      <AddUserDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddUser}
        isLoading={createUserMutation.isPending}
      />

      {selectedUser && (
        <EditUsernameDialog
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