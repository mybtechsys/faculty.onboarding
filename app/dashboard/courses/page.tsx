"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { CourseTable } from "./components/course-table";
import { AddCourseDialog } from "./components/add-course-dialog";
import { EditCourseDialog } from "./components/edit-course-dialog";
import {
  useCourses,
  useCreateCourse,
  useUpdateCourse,
  useDeleteCourse,
  useToggleCourseStatus,
} from "./hooks/use-courses";
import type { CourseData } from "./data/schema";

export default function CoursesPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<CourseData | null>(null);

  // React Query hooks
  const { data: courses = [], isLoading, error } = useCourses();
  const createCourseMutation = useCreateCourse();
  const updateCourseMutation = useUpdateCourse();
  const deleteCourseMutation = useDeleteCourse();
  const toggleStatusMutation = useToggleCourseStatus();

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch courses");
      console.error("Error fetching courses:", error);
    }
  }, [error]);

  // Function to add a new course
  const handleAddCourse = async (course: Omit<CourseData, "id">) => {
    try {
      await createCourseMutation.mutateAsync(course);
      setIsAddDialogOpen(false);
      toast.success("Course added successfully");
    } catch (error) {
      toast.error("Failed to add course");
      console.error("Error adding course:", error);
    }
  };

  // Function to edit a course
  const handleEditCourse = async (updatedCourse: CourseData) => {
    try {
      await updateCourseMutation.mutateAsync({
        id: updatedCourse.id,
        data: updatedCourse,
      });
      setIsEditDialogOpen(false);
      setSelectedCourse(null);
      toast.success("Course updated successfully");
    } catch (error) {
      toast.error("Failed to update course");
      console.error("Error updating course:", error);
    }
  };

  // Function to toggle course status
  const handleToggleStatus = async (id: string) => {
    try {
      await toggleStatusMutation.mutateAsync(id);
      toast.success("Course status updated");
    } catch (error) {
      toast.error("Failed to update course status");
      console.error("Error toggling course status:", error);
    }
  };

  // Function to open edit dialog
  const handleEdit = (course: CourseData) => {
    setSelectedCourse(course);
    setIsEditDialogOpen(true);
  };

  // Function to delete a course
  const handleDeleteCourse = async (id: string) => {
    try {
      await deleteCourseMutation.mutateAsync(id);
      toast.success("Course deleted successfully");
    } catch (error) {
      toast.error("Failed to delete course");
      console.error("Error deleting course:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Courses</h1>
          <p className="text-muted-foreground">
            Manage your academic courses and their details.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Course
        </Button>
      </div>

      <CourseTable
        courses={courses}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDeleteCourse}
        isLoading={isLoading}
      />

      <AddCourseDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddCourse}
      />

      {selectedCourse && (
        <EditCourseDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          course={selectedCourse}
          onSave={handleEditCourse}
        />
      )}
    </div>
  );
}