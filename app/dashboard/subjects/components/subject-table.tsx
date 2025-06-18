"use client";

import { Edit, MoreHorizontal } from "lucide-react";
import type { Subject } from "@/app/dashboard/subjects/page";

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

interface SubjectTableProps {
  subjects: Subject[];
  onEdit: (subject: Subject) => void;
  onToggleStatus: (id: string) => void;
}

export function SubjectTable({
  subjects,
  onEdit,
  onToggleStatus,
}: SubjectTableProps) {
  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">ID</TableHead>
            <TableHead className="w-[120px]">Code</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="hidden md:table-cell">Description</TableHead>
            <TableHead className="w-[80px] text-center">Units</TableHead>
            <TableHead className="w-[80px] text-center">LEC</TableHead>
            <TableHead className="w-[80px] text-center">LAB</TableHead>
            <TableHead className="w-[80px] text-center">PREP</TableHead>
            <TableHead className="w-[120px]">Status</TableHead>
            <TableHead className="w-[80px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {subjects.length === 0 ? (
            <TableRow>
              <TableCell colSpan={10} className="h-24 text-center">
                No subjects found.
              </TableCell>
            </TableRow>
          ) : (
            subjects.map(subject => (
              <TableRow key={subject.id}>
                <TableCell className="font-medium">{subject.id}</TableCell>
                <TableCell>{subject.code}</TableCell>
                <TableCell>{subject.name}</TableCell>
                <TableCell className="hidden md:table-cell max-w-xs truncate">
                  {subject.description}
                </TableCell>
                <TableCell className="text-center">{subject.units}</TableCell>
                <TableCell className="text-center">{subject.lec}</TableCell>
                <TableCell className="text-center">{subject.lab}</TableCell>
                <TableCell className="text-center">{subject.prep}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={subject.status === "active"}
                      onCheckedChange={() => onToggleStatus(subject.id)}
                    />
                    <Badge
                      variant={
                        subject.status === "active" ? "default" : "secondary"
                      }
                    >
                      {subject.status === "active" ? "Active" : "Inactive"}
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
                      <DropdownMenuItem onClick={() => onEdit(subject)}>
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
