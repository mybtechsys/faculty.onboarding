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
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

interface CourseSummaryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course?: CourseData;
}

export function CourseSummaryDialog({ open, onOpenChange, course }: CourseSummaryDialogProps) {
  // Use mock data if no course is provided
  const mockCourse: CourseData = {
    id: "1",
    code: "CS101",
    name: "Introduction to Programming",
    units: "3",
    status: "ACTIVE",
    lec: 3,
    lab: 2,
    prep: 1,
    type: "Core",
    yearLevel: "FIRST_YEAR",
    semester: "FIRST_SEMESTER",
    description: "Learn the basics of programming.",
  };
  const displayCourse = course || mockCourse;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Course Summary</DialogTitle>
          <DialogDescription>Quick overview of the course details.</DialogDescription>
        </DialogHeader>
        <div className="py-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Field</TableHead>
                <TableHead>Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Code</TableCell>
                <TableCell>{displayCourse.code}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>{displayCourse.name}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Description</TableCell>
                <TableCell>{displayCourse.description || '-'}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Type</TableCell>
                <TableCell>{displayCourse.type || '-'}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Status</TableCell>
                <TableCell>{displayCourse.status}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Units</TableCell>
                <TableCell>{displayCourse.units}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Lecture Hours</TableCell>
                <TableCell>{displayCourse.lec ?? '-'}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Lab Hours</TableCell>
                <TableCell>{displayCourse.lab ?? '-'}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Prep Hours</TableCell>
                <TableCell>{displayCourse.prep ?? '-'}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Year Level</TableCell>
                <TableCell>{displayCourse.yearLevel || '-'}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Semester</TableCell>
                <TableCell>{displayCourse.semester || '-'}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
        <DialogFooter className="pt-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 