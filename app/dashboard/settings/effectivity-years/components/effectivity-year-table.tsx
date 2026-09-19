"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Edit, Trash2, Star, Loader2 } from "lucide-react";
import { StatusSwitch } from "@/components/mappers/status-switch";
import {
  CURRENT_TERM_SEMESTERS,
  termSemesterLabel,
  type EffectivityYear,
  type TermSemester,
} from "../types";

interface EffectivityYearTableProps {
  data: EffectivityYear[];
  loading?: boolean;
  onEdit: (year: EffectivityYear) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
  /** Resolves true on success so the term dialog only closes once the recalculation has landed. */
  onSetCurrent: (id: string, semester: TermSemester) => Promise<boolean>;
  isSettingCurrent?: boolean;
}

export function EffectivityYearTable({
  data,
  loading = false,
  onEdit,
  onDelete,
  onToggleStatus,
  onSetCurrent,
  isSettingCurrent = false,
}: EffectivityYearTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [yearToDelete, setYearToDelete] = useState<EffectivityYear | null>(null);
  const [termYear, setTermYear] = useState<EffectivityYear | null>(null);
  // Starts empty every time the dialog opens: the semester is always an explicit choice, never a
  // default someone confirms without reading - confirming recalculates every faculty member's load.
  const [termSemester, setTermSemester] = useState<TermSemester | "">("");

  const handleDeleteClick = (year: EffectivityYear) => {
    setYearToDelete(year);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (yearToDelete) {
      onDelete(yearToDelete.id);
      setDeleteDialogOpen(false);
      setYearToDelete(null);
    }
  };

  const openTermDialog = (year: EffectivityYear) => {
    setTermYear(year);
    setTermSemester("");
  };

  const handleTermDialogChange = (open: boolean) => {
    if (!open && !isSettingCurrent) {
      setTermYear(null);
    }
  };

  const handleConfirmTerm = async () => {
    if (!termYear || !termSemester) return;
    const succeeded = await onSetCurrent(termYear.id, termSemester);
    if (succeeded) {
      setTermYear(null);
    }
  };

  if (loading) {
    return <div className="text-center py-4">Loading...</div>;
  }

  if (!data || data.length === 0) {
    return <div className="text-center py-4 text-muted-foreground">No academic years found</div>;
  }

  const selectedSemesterLabel = termSemesterLabel(termSemester);

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Year Range</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Current</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((year) => (
            <TableRow key={year.id}>
              <TableCell className="font-medium">{year.yearRange}</TableCell>
              <TableCell>{year.description || "-"}</TableCell>
              <TableCell>
                {year.isCurrent ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default" className="gap-1">
                      <Star className="h-3 w-3" />
                      Current
                    </Badge>
                    {year.currentSemester ? (
                      <span className="text-sm">{termSemesterLabel(year.currentSemester)}</span>
                    ) : (
                      <span className="text-sm font-medium text-destructive">Semester not set</span>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openTermDialog(year)}
                    >
                      {year.currentSemester ? "Change Semester" : "Set Semester"}
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openTermDialog(year)}
                    disabled={year.status !== "ACTIVE"}
                  >
                    Set as Current
                  </Button>
                )}
              </TableCell>
              <TableCell>
                <StatusSwitch
                  checked={year.status === "ACTIVE"}
                  onToggle={() => onToggleStatus(year.id)}
                  id={`status-${year.id}`}
                  entityName={year.yearRange}
                />
              </TableCell>
              <TableCell>
                {new Date(year.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex space-x-2 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(year)}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteClick(year)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={termYear !== null} onOpenChange={handleTermDialogChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {termYear?.isCurrent ? "Change Current Semester" : "Set Current Academic Year"}
            </DialogTitle>
            <DialogDescription>
              Choose the semester that is running now for {termYear?.yearRange}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="current-term-semester">Semester</Label>
              <Select
                value={termSemester}
                onValueChange={(value) =>
                  setTermSemester(
                    CURRENT_TERM_SEMESTERS.find((option) => option.value === value)?.value ?? ""
                  )
                }
                disabled={isSettingCurrent}
              >
                <SelectTrigger id="current-term-semester">
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  {CURRENT_TERM_SEMESTERS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <p className="text-sm text-muted-foreground">
              Teaching units for all faculty will be recalculated from their {termYear?.yearRange}{" "}
              {selectedSemesterLabel ?? "semester"} schedules. Faculty with no schedules in that
              semester will show 0 units.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleTermDialogChange(false)}
              disabled={isSettingCurrent}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirmTerm}
              disabled={!termSemester || isSettingCurrent}
            >
              {isSettingCurrent ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Recalculating units...
                </>
              ) : (
                "Confirm"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              academic year "{yearToDelete?.yearRange}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
