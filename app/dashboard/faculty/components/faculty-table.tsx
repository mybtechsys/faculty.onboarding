"use client";

import { Edit, MoreHorizontal } from "lucide-react";
import type { Faculty } from "@/app/dashboard/faculty/page";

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

interface FacultyTableProps {
  faculty: Faculty[];
  onEdit: (faculty: Faculty) => void;
  onToggleStatus: (id: string) => void;
}

export function FacultyTable({
  faculty,
  onEdit,
  onToggleStatus,
}: FacultyTableProps) {
  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">ID</TableHead>
            <TableHead className="hidden lg:table-cell">
              Office Primary
            </TableHead>
            <TableHead className="w-[100px]">Type</TableHead>
            <TableHead className="hidden md:table-cell">Designation</TableHead>
            <TableHead className="w-[80px] text-center">Enroll</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="hidden md:table-cell">Citation</TableHead>
            <TableHead className="w-[120px]">Status</TableHead>
            <TableHead className="hidden lg:table-cell">Reports To</TableHead>
            <TableHead className="w-[80px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {faculty.length === 0 ? (
            <TableRow>
              <TableCell colSpan={10} className="h-24 text-center">
                No faculty members found.
              </TableCell>
            </TableRow>
          ) : (
            faculty.map(facultyMember => (
              <TableRow key={facultyMember.id}>
                <TableCell className="font-medium">
                  {facultyMember.id}
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  {facultyMember.officePrimary}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      facultyMember.type === "Full-time"
                        ? "default"
                        : facultyMember.type === "Part-time"
                        ? "secondary"
                        : facultyMember.type === "Adjunct"
                        ? "outline"
                        : "destructive"
                    }
                  >
                    {facultyMember.type}
                  </Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {facultyMember.designationLevel}
                </TableCell>
                <TableCell className="text-center">
                  <Badge
                    variant={
                      facultyMember.enroll === "Yes" ? "default" : "secondary"
                    }
                  >
                    {facultyMember.enroll}
                  </Badge>
                </TableCell>
                <TableCell>{facultyMember.name}</TableCell>
                <TableCell className="hidden md:table-cell">
                  {facultyMember.citation}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={facultyMember.status === "active"}
                      onCheckedChange={() => onToggleStatus(facultyMember.id)}
                    />
                    <Badge
                      variant={
                        facultyMember.status === "active"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {facultyMember.status === "active"
                        ? "Active"
                        : "Inactive"}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  {facultyMember.reportsTo}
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
                      <DropdownMenuItem onClick={() => onEdit(facultyMember)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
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
