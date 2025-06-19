"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/lib/utils/axiosUtil";

import { Button } from "@/components/ui/button";
import { RoomTable } from "@/app/dashboard/rooms/components/room-table";
import { AddRoomDialog } from "@/app/dashboard/rooms/components/add-room-dialog";
import { EditRoomDialog } from "@/app/dashboard/rooms/components/edit-room-dialog";

// Define the Room type
export interface Room {
  id: string;
  name: string;
  lecture: boolean;
  lab: boolean;
  location: string;
  primaryOffice: string;
  secondaryOffice: string;
  status: "active" | "inactive";
}

// Constants moved to separate file

export default function RoomsPage() {
  const queryClient = useQueryClient();

  // Fetch rooms
  const { data: rooms = [], isLoading } = useQuery<Room[]>({
    queryKey: ["rooms"],
    queryFn: async () => {
      const { data } = await axiosInstance.get("/api/rooms");
      return data;
    },
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  // Add room mutation
  const addRoomMutation = useMutation({
    mutationFn: async (room: Omit<Room, "id">) => {
      const { data } = await axiosInstance.post("/api/rooms", room);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });

  // Edit room mutation
  const editRoomMutation = useMutation({
    mutationFn: async (room: Room) => {
      const { data } = await axiosInstance.put(`/api/rooms/${room.id}`, room);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });

  // Toggle status mutation
  const toggleStatusMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.post(`/api/rooms/${id}/toggle-status`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });

  // Delete room mutation
  const deleteRoomMutation = useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/api/rooms/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Function to add a new room
  const handleAddRoom = (room: Omit<Room, "id">) => {
    addRoomMutation.mutate(room);
    setIsAddDialogOpen(false);
  };

  // Function to edit a room
  const handleEditRoom = (updatedRoom: Room) => {
    editRoomMutation.mutate(updatedRoom);
    setIsEditDialogOpen(false);
    setSelectedRoom(null);
  };

  // Function to toggle room status
  const handleToggleStatus = (id: string) => {
    toggleStatusMutation.mutate(id);
  };

  // Function to delete a room
  const handleDeleteRoom = (id: string) => {
    deleteRoomMutation.mutate(id);
  };

  // Function to open edit dialog
  const handleEdit = (room: Room) => {
    setSelectedRoom(room);
    setIsEditDialogOpen(true);
  };

  // Filter and search rooms
  const filteredRooms = rooms.filter(room => {
    const matchesFilter = filter !== "all" ? room.status === filter : true;
    const matchesSearch = search
      ? room.name.toLowerCase().includes(search.toLowerCase()) ||
        room.location.toLowerCase().includes(search.toLowerCase())
      : true;
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Rooms</h1>
          <p className="text-muted-foreground">
            Manage your facility rooms and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Room
        </Button>
      </div>

      <RoomTable
        rooms={filteredRooms}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        filter={filter}
        onFilterChange={setFilter}
        search={search}
        onSearchChange={setSearch}
        onDelete={handleDeleteRoom}
      />

      <AddRoomDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddRoom}
      />

      {selectedRoom && (
        <EditRoomDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          room={selectedRoom}
          onSave={handleEditRoom}
        />
      )}
    </div>
  );
}
