"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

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

// Sample data
const initialRooms: Room[] = [
  {
    id: "RM001",
    name: "Science Hall 101",
    lecture: true,
    lab: false,
    location: "Science Building, 1st Floor",
    primaryOffice: "Department of Physics",
    secondaryOffice: "Department of Chemistry",
    status: "active",
  },
  {
    id: "RM002",
    name: "Computer Lab A",
    lecture: false,
    lab: true,
    location: "Technology Building, 2nd Floor",
    primaryOffice: "Department of Computer Science",
    secondaryOffice: "Department of Engineering",
    status: "active",
  },
  {
    id: "RM003",
    name: "Lecture Hall 201",
    lecture: true,
    lab: false,
    location: "Main Building, 2nd Floor",
    primaryOffice: "Department of Humanities",
    secondaryOffice: "Department of Social Sciences",
    status: "active",
  },
  {
    id: "RM004",
    name: "Biology Lab",
    lecture: false,
    lab: true,
    location: "Science Building, 3rd Floor",
    primaryOffice: "Department of Biology",
    secondaryOffice: "Department of Health Sciences",
    status: "inactive",
  },
  {
    id: "RM005",
    name: "Conference Room A",
    lecture: true,
    lab: false,
    location: "Administration Building, 1st Floor",
    primaryOffice: "Office of the Dean",
    secondaryOffice: "Faculty Affairs",
    status: "active",
  },
];

// Constants moved to separate file

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>(initialRooms);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  // Function to add a new room
  const handleAddRoom = (room: Omit<Room, "id">) => {
    // Generate a simple ID (in a real app, this would come from the backend)
    const newId = `RM${String(rooms.length + 1).padStart(3, "0")}`;

    const newRoom: Room = {
      id: newId,
      ...room,
    };

    setRooms([...rooms, newRoom]);
    setIsAddDialogOpen(false);
  };

  // Function to edit a room
  const handleEditRoom = (updatedRoom: Room) => {
    setRooms(
      rooms.map((room) => (room.id === updatedRoom.id ? updatedRoom : room))
    );
    setIsEditDialogOpen(false);
    setSelectedRoom(null);
  };

  // Function to toggle room status
  const handleToggleStatus = (id: string) => {
    setRooms(
      rooms.map((room) =>
        room.id === id
          ? {
              ...room,
              status: room.status === "active" ? "inactive" : "active",
            }
          : room
      )
    );
  };

  // Function to open edit dialog
  const handleEdit = (room: Room) => {
    setSelectedRoom(room);
    setIsEditDialogOpen(true);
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
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Room
        </Button>
      </div>

      <RoomTable
        rooms={rooms}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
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
