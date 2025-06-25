"use client";

import { Edit, MoreHorizontal } from "lucide-react";
import type { SectionData } from "@/app/dashboard/sections/data/schema";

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

interface SectionTableProps {
  sections: SectionData[];
  onEdit: (section: SectionData) => void;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
}

export function SectionTable({
  sections,
  onEdit,
  onToggleStatus,
  onDelete,
}: SectionTableProps) {
  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="hidden md:table-cell">Curriculum</TableHead>
            <TableHead className="hidden lg:table-cell">
              Academic Year
            </TableHead>
            <TableHead>Semester</TableHead>
            <TableHead className="hidden md:table-cell">Year Level</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="w-[120px]">Status</TableHead>
            <TableHead className="w-[80px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sections.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="h-24 text-center">
                No sections found.
              </TableCell>
            </TableRow>
          ) : (
            sections.map((section) => (
              <TableRow key={section.id}>
                <TableCell className="hidden md:table-cell">
                  {section.curriculum}
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  {section.academicYear}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      section.semester === "FIRST_SEMESTER"
                        ? "default"
                        : section.semester === "SECOND_SEMESTER"
                        ? "secondary"
                        : "outline"
                    }
                  >
                    {section.semester}
                  </Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {section.yearLevel}
                </TableCell>
                <TableCell>{section.name}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={section.status === "ACTIVE"}
                      onCheckedChange={() => onToggleStatus(section.id)}
                    />
                    <Badge
                      variant={
                        section.status === "ACTIVE" ? "default" : "secondary"
                      }
                    >
                      {section.status === "ACTIVE" ? "Active" : "Inactive"}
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
                      <DropdownMenuItem onClick={() => onEdit(section)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDelete(section.id)}
                        className="text-red-600"
                      >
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
