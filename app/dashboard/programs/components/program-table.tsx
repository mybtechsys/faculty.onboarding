"use client";

import { Edit, MoreHorizontal } from "lucide-react";
import type { Program } from "@/app/dashboard/programs/page";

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

interface ProgramTableProps {
  programs: Program[];
  onEdit: (program: Program) => void;
  onToggleStatus: (id: string) => void;
}

export function ProgramTable({
  programs,
  onEdit,
  onToggleStatus,
}: ProgramTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">ID</TableHead>
            <TableHead>Office</TableHead>
            <TableHead className="w-[150px]">Short Name</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="w-[120px]">Status</TableHead>
            <TableHead>Focal Person</TableHead>
            <TableHead className="w-[80px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {programs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="h-24 text-center">
                No programs found.
              </TableCell>
            </TableRow>
          ) : (
            programs.map(program => (
              <TableRow key={program.id}>
                <TableCell className="font-medium">{program.id}</TableCell>
                <TableCell>{program.office}</TableCell>
                <TableCell>{program.shortName}</TableCell>
                <TableCell>{program.name}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={program.status === "active"}
                      onCheckedChange={() => onToggleStatus(program.id)}
                    />
                    <Badge
                      variant={
                        program.status === "active" ? "default" : "secondary"
                      }
                    >
                      {program.status === "active" ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>{program.focalPerson}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEdit(program)}>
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
