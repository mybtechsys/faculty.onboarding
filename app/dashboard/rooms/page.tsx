"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { Plus, Upload, Download, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/use-debounce";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RoomTable } from "./components/room-table";
import { AddRoomDialog } from "./components/add-room-dialog";
import { EditRoomDialog } from "./components/edit-room-dialog";
import {
  useRoomsPaginated,
  useCreateRoom,
  useUpdateRoom,
  useDeleteRoom,
  useToggleRoomStatus,
  useExportRooms,
} from "./hooks/use-rooms";
import type { RoomData } from "./data/schema";
import { PaginationParams } from "@/lib/types/pagination";

export default function RoomsPage() {
  const router = useRouter();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<RoomData | null>(null);
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });
  
  // Filter state
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  // Debounce the search query to avoid too many API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  
  // Memoize the query parameters to prevent infinite loops
  const queryParams = useMemo(
    () => ({
      ...paginationParams,
      filters: {
        ...filters,
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
      },
    }),
    [paginationParams, filters, debouncedSearchQuery]
  );

  // React Query hooks
  const { 
    data: paginatedData, 
    isLoading, 
    error 
  } = useRoomsPaginated(queryParams);
  
  const rooms = paginatedData?.content || [];
  const totalElements = paginatedData?.totalElements || 0;
  const totalPages = paginatedData?.totalPages || 0;
  const createRoomMutation = useCreateRoom();
  const updateRoomMutation = useUpdateRoom();
  const deleteRoomMutation = useDeleteRoom();
  const toggleStatusMutation = useToggleRoomStatus();
  const exportRooms = useExportRooms();
  
  // Pagination handlers - using useCallback to prevent recreating functions
  const handlePageChange = useCallback((page: number) => {
    setPaginationParams((prev) => ({ ...prev, page }));
  }, []);
  
  const handlePageSizeChange = useCallback((size: number) => {
    setPaginationParams((prev) => ({ ...prev, size, page: 0 }));
  }, []);
  
  const handleSortChange = useCallback((sortBy: string, sortDirection: "ASC" | "DESC") => {
    setPaginationParams((prev) => ({
      ...prev,
      sortBy,
      sortDirection,
      page: 0,
    }));
  }, []);
  
  // Filter handlers - using useCallback to prevent recreating functions
  const handleFilterChange = useCallback((newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPaginationParams((prev) => ({ ...prev, page: 0 })); // Reset to first page when filtering
  }, []);
  
  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    // Don't reset page immediately - let the debounced effect handle it
  }, []);
  
  // Reset to first page when debounced search actually changes
  useEffect(() => {
    if (debouncedSearchQuery !== undefined) {
      setPaginationParams((prev) => ({ ...prev, page: 0 }));
    }
  }, [debouncedSearchQuery]);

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

  // Export handlers
  const handleExportCurrentPage = useCallback(() => {
    exportRooms.exportCurrentPage({
      page: paginationParams.page,
      size: paginationParams.size,
      sortBy: paginationParams.sortBy,
      sortDirection: paginationParams.sortDirection,
      filters: {
        ...filters,
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
      },
    });
  }, [exportRooms, paginationParams, filters, debouncedSearchQuery]);

  const handleExportAll = useCallback(() => {
    exportRooms.exportAll({
      filters: {
        ...filters,
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
      },
    });
  }, [exportRooms, filters, debouncedSearchQuery]);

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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExportCurrentPage}>
                Export Current Page ({rooms.length} records)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportAll}>
                Export All ({totalElements} records)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" onClick={() => router.push("/dashboard/rooms/import")}>
            <Upload className="mr-2 h-4 w-4" />
            Bulk Import
          </Button>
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
          currentPage: paginationParams.page,
          totalPages,
          totalElements,
          pageSize: paginationParams.size,
          onPageChange: handlePageChange,
          onPageSizeChange: handlePageSizeChange,
        }}
        onSortChange={handleSortChange}
        filters={filters}
        onFilterChange={handleFilterChange}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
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