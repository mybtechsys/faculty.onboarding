"use client";

import { Edit, MoreHorizontal, Trash2 } from "lucide-react";
import type { Room } from "@/app/dashboard/rooms/page";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import React from "react";

interface RoomTableProps {
  rooms: Room[];
  onEdit: (room: Room) => void;
  onToggleStatus: (id: string) => void;
  filter: string;
  onFilterChange: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onDelete: (id: string) => void;
}

export function RoomTable({ rooms, onEdit, onToggleStatus, filter, onFilterChange, search, onSearchChange, onDelete }: RoomTableProps) {
  return (
    <div className="rounded-md border overflow-x-auto">
      <div className="flex flex-col md:flex-row md:items-center gap-2 p-4">
        <Input
          placeholder="Search by name or location..."
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          className="max-w-xs"
        />
        <Select value={filter} onValueChange={onFilterChange}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="w-[100px] text-center">Lecture</TableHead>
            <TableHead className="w-[80px] text-center">Lab</TableHead>
            <TableHead className="hidden md:table-cell">Location</TableHead>
            <TableHead className="hidden lg:table-cell">Primary Office</TableHead>
            <TableHead className="hidden lg:table-cell">Secondary Office</TableHead>
            <TableHead className="w-[120px]">Status</TableHead>
            <TableHead className="w-[80px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rooms.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="h-24 text-center">
                No rooms found.
              </TableCell>
            </TableRow>
          ) : (
            rooms.map(room => (
              <TableRow key={room.id}>
                <TableCell>{room.name}</TableCell>
                <TableCell className="text-center">
                  <div className="flex justify-center">
                    <Checkbox checked={room.lecture} disabled />
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex justify-center">
                    <Checkbox checked={room.lab} disabled />
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {room.location}
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  {room.primaryOffice}
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  {room.secondaryOffice}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={room.status === "active"}
                      onCheckedChange={() => onToggleStatus(room.id)}
                    />
                    <Badge
                      variant={
                        room.status === "active" ? "default" : "secondary"
                      }
                    >
                      {room.status === "active" ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEdit(room)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onDelete(room.id)} className="text-red-600 focus:text-red-600">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
