"use client";

import type { CourseData } from "../data/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getEnumLabel, YearLevelLabels, SemesterLabels } from "@/lib/constants/enums";

interface CourseSummaryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course?: CourseData;
}

export function CourseSummaryDialog({ open, onOpenChange, course }: CourseSummaryDialogProps) {
  if (!course) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {course.code} - {course.name}
            <Badge variant={course.status === "ACTIVE" ? "default" : "secondary"}>
              {course.status}
            </Badge>
          </DialogTitle>
          <DialogDescription>Course details and unit breakdown</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Course Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-1">Course Code</h4>
              <p className="text-lg font-medium">{course.code}</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-1">Total Units</h4>
              <p className="text-lg font-medium">{course.units}</p>
            </div>
          </div>

          {/* Course Title */}
          <div>
            <h4 className="font-semibold text-sm text-muted-foreground mb-1">Course Title</h4>
            <p className="text-base">{course.name}</p>
          </div>

          {/* Unit Breakdown */}
          <div>
            <h4 className="font-semibold text-sm text-muted-foreground mb-2">Unit Breakdown</h4>
            <div className="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{course.lec || 0}</p>
                <p className="text-xs text-muted-foreground">Lecture</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{course.lab || 0}</p>
                <p className="text-xs text-muted-foreground">Laboratory</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-600">{course.prep || 0}</p>
                <p className="text-xs text-muted-foreground">Preparation</p>
              </div>
            </div>
          </div>

          {/* Academic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-1">Year Level</h4>
              <p className="text-sm">
                {course.yearLevel ? getEnumLabel(YearLevelLabels, course.yearLevel) : '-'}
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-1">Semester</h4>
              <p className="text-sm">
                {course.semester ? getEnumLabel(SemesterLabels, course.semester) : '-'}
              </p>
            </div>
          </div>

          {/* Course Type */}
          {course.type && (
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-1">Course Type</h4>
              <Badge variant="outline">{course.type}</Badge>
            </div>
          )}

          {/* Description */}
          {course.description && (
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-1">Description</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{course.description}</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 