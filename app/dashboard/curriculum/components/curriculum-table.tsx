"use client";

import { Edit, MoreHorizontal } from "lucide-react";
import type { Curriculum } from "@/app/dashboard/curriculum/page";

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

interface CurriculumTableProps {
  curricula: Curriculum[];
  onEdit: (curriculum: Curriculum) => void;
  onToggleStatus: (id: string) => void;
}

export function CurriculumTable({
  curricula,
  onEdit,
  onToggleStatus,
}: CurriculumTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">ID</TableHead>
            <TableHead>Program</TableHead>
            <TableHead className="w-[180px]">Effectivity</TableHead>
            <TableHead className="w-[120px]">Status</TableHead>
            <TableHead className="w-[80px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {curricula.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center">
                No curricula found.
              </TableCell>
            </TableRow>
          ) : (
            curricula.map(curriculum => (
              <TableRow key={curriculum.id}>
                <TableCell className="font-medium">{curriculum.id}</TableCell>
                <TableCell>{curriculum.program}</TableCell>
                <TableCell>{curriculum.effectivity}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={curriculum.status === "active"}
                      onCheckedChange={() => onToggleStatus(curriculum.id)}
                    />
                    <Badge
                      variant={
                        curriculum.status === "active" ? "default" : "secondary"
                      }
                    >
                      {curriculum.status === "active" ? "Active" : "Inactive"}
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
                      <DropdownMenuItem onClick={() => onEdit(curriculum)}>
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
