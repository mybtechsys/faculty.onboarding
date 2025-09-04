"use client";

import { useState, useEffect } from "react";
import { Plus, Calendar } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { RoomTable } from "./components/room-table";
import { AddRoomDialog } from "./components/add-room-dialog";
import { EditRoomDialog } from "./components/edit-room-dialog";
import {
  useRoomsPaginated,
  useCreateRoom,
  useUpdateRoom,
  useDeleteRoom,
  useToggleRoomStatus,
} from "./hooks/use-rooms";
import type { RoomData } from "./data/schema";

export default function RoomsPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<RoomData | null>(null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");
  const router = useRouter();

  // React Query hooks
  const { 
    data: paginatedData, 
    isLoading, 
    error 
  } = useRoomsPaginated({ 
    page, 
    size: pageSize,
    sortBy,
    sortDirection,
    status: filters.status,
    isLecture: filters.isLecture ? filters.isLecture[0] === 'true' : undefined,
    isLaboratory: filters.isLaboratory ? filters.isLaboratory[0] === 'true' : undefined,
    instituteId: filters.instituteId ? filters.instituteId[0] : undefined,
    search: searchQuery,
  });
  
  const rooms = (paginatedData?.content || []) as RoomData[];
  const totalPages = paginatedData?.totalPages || 0;
  const totalElements = paginatedData?.totalElements || 0;
  const createRoomMutation = useCreateRoom();
  const updateRoomMutation = useUpdateRoom();
  const deleteRoomMutation = useDeleteRoom();
  const toggleStatusMutation = useToggleRoomStatus();

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch rooms");
      console.error("Error fetching rooms:", error);
    }
  }, [error]);

  // Function to add a new room
  const handleAddRoom = async (room: Omit<RoomData, "id" | "createdAt" | "updatedAt" | "institutePrimary" | "instituteSecondary">) => {
    try {
      await createRoomMutation.mutateAsync(room);
      setIsAddDialogOpen(false);
      toast.success("Room added successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to add room";
      toast.error(errorMessage);
      console.error("Error adding room:", error);
      // Don't close dialog on error so user can try again
    }
  };

  // Function to edit a room
  const handleEditRoom = async (updatedRoom: RoomData) => {
    try {
      await updateRoomMutation.mutateAsync({
        id: updatedRoom.id,
        data: updatedRoom,
      });
      setIsEditDialogOpen(false);
      setSelectedRoom(null);
      toast.success("Room updated successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to update room";
      toast.error(errorMessage);
      console.error("Error updating room:", error);
    }
  };

  // Function to toggle room status
  const handleToggleStatus = (id: string) => {
    // StatusSwitch component handles the mutation and toasts
    toggleStatusMutation.mutate(id);
  };

  // Function to open edit dialog
  const handleEdit = (room: RoomData) => {
    setSelectedRoom(room);
    setIsEditDialogOpen(true);
  };

  // Function to handle sort change
  const handleSortChange = (sortBy: string, sortDirection: "ASC" | "DESC") => {
    setSortBy(sortBy);
    setSortDirection(sortDirection);
    setPage(0); // Reset to first page when sorting
  };

  // Function to delete a room
  const handleDeleteRoom = async (id: string) => {
    try {
      await deleteRoomMutation.mutateAsync(id);
      toast.success("Room deleted successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to delete room";
      toast.error(errorMessage);
      console.error("Error deleting room:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Rooms</h1>
          <p className="text-muted-foreground">
            Manage your facility rooms and their details.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Room
          </Button>
        </div>
      </div>

      <RoomTable
        rooms={rooms}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDeleteRoom}
        isLoading={isLoading}
        pagination={{
          currentPage: page,
          totalPages,
          totalElements,
          pageSize,
          onPageChange: setPage,
          onPageSizeChange: setPageSize,
        }}
        onSortChange={handleSortChange}
        filters={filters}
        onFilterChange={setFilters}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <AddRoomDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddRoom}
        isLoading={createRoomMutation.isPending}
      />

      {selectedRoom && (
        <EditRoomDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          room={selectedRoom}
          onSave={handleEditRoom}
          isLoading={updateRoomMutation.isPending}
        />
      )}
    </div>
  );
}