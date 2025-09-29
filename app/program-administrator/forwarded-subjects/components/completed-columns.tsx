"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";
import { ForwardedSubjectResponseDto } from "../data/schema";
import { format } from "date-fns";
import { Eye, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

// Action button component
function ViewScheduleButton({ forwardId }: { forwardId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleViewClick = () => {
    setLoading(true);
    router.push(`/program-administrator/forwarded-subjects/assign/${forwardId}`);
  };

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={handleViewClick}
      disabled={loading}
    >
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading...
        </>
      ) : (
        <>
          <Eye className="mr-2 h-4 w-4" />
          View Schedule
        </>
      )}
    </Button>
  );
}

export const completedColumns: ColumnDef<ForwardedSubjectResponseDto>[] = [
  {
    accessorKey: "subjectCode",
    header: ({ column }) => (
      <SortableHeader column={column}>Subject Code</SortableHeader>
    ),
    cell: ({ row }) => {
      const subject = row.original;
      return (
        <div className="font-medium">{subject.subjectCode}</div>
      );
    },
  },
  {
    accessorKey: "subjectName",
    header: ({ column }) => (
      <SortableHeader column={column}>Subject Name</SortableHeader>
    ),
    cell: ({ row }) => {
      const subject = row.original;
      return (
        <div>
          <div className="font-medium">{subject.subjectName}</div>
          <div className="text-sm text-muted-foreground">
            {subject.units} units ({subject.lec}/{subject.lab}/{subject.prep})
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "targetSectionName",
    header: ({ column }) => (
      <SortableHeader column={column}>Section</SortableHeader>
    ),
    cell: ({ row }) => {
      const subject = row.original;
      return (
        <div>
          <div className="font-medium">{subject.targetSectionName || "-"}</div>
          <div className="text-sm text-muted-foreground">
            {subject.targetInstituteName}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "assignedToName",
    header: ({ column }) => (
      <SortableHeader column={column}>Assigned To</SortableHeader>
    ),
    cell: ({ row }) => {
      return <div>{row.original.assignedToName}</div>;
    },
  },
  {
    accessorKey: "forwardedByName",
    header: ({ column }) => (
      <SortableHeader column={column}>Forwarded By</SortableHeader>
    ),
    cell: ({ row }) => {
      return <div>{row.original.forwardedByName}</div>;
    },
  },
  {
    accessorKey: "createdAt",
    header: ({ column }) => (
      <SortableHeader column={column}>Date</SortableHeader>
    ),
    cell: ({ row }) => {
      const date = row.original.createdAt;
      return date ? format(new Date(date), "MMM dd, yyyy") : "-";
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      return <ViewScheduleButton forwardId={row.original.id} />;
    },
  },
];