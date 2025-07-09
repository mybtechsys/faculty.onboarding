"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import type { CourseData } from "../data/schema";
import { COURSE_TYPES } from "../data/schema";
import { YearLevelLabels, SemesterLabels } from "@/lib/constants/enums";
import { useCurriculumList } from "@/app/dashboard/sections/hooks/use-curriculum-list";
import { useSubjects } from "@/app/dashboard/subjects/hooks/use-subjects";
import { Autocomplete } from "@/components/ui/autocomplete";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Define the form schema
const formSchema = z.object({
  id: z.string(),
  curriculumId: z.string().min(1, "Curriculum is required"),
  subjectId: z.string().min(1, "Subject is required"),
  type: z.string().min(1, "Course type is required"),
  yearLevel: z.string().optional(),
  semester: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

type FormValues = z.infer<typeof formSchema>;

interface EditCourseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: CourseData;
  onSave: (course: FormValues) => void;
  isLoading?: boolean;
}

export function EditCourseDialog({
  open,
  onOpenChange,
  course,
  onSave,
  isLoading = false,
}: EditCourseDialogProps) {

  const { data: curriculumList = [], isLoading: isLoadingCurriculum } = useCurriculumList();
  const { data: subjects = [], isLoading: isLoadingSubjects } = useSubjects();

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: course.id,
      curriculumId: course.curriculumId || "",
      subjectId: course.subjectId || "",
      type: course.type || "",
      yearLevel: course.yearLevel || "",
      semester: course.semester || "",
      status: (course.status || "ACTIVE") as "ACTIVE" | "INACTIVE",
    },
  });

  // Update form values when course changes
  useEffect(() => {
    form.reset({
      id: course.id,
      curriculumId: course.curriculumId || "",
      subjectId: course.subjectId || "",
      type: course.type || "",
      yearLevel: course.yearLevel || "",
      semester: course.semester || "",
      status: (course.status || "ACTIVE") as "ACTIVE" | "INACTIVE",
    });
  }, [form, course]);

  // Handle form submission
  function onSubmit(values: FormValues) {
    onSave(values);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Course</DialogTitle>
          <DialogDescription>
            Update the course details below.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Curriculum Selection Section */}
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="curriculumId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Curriculum</FormLabel>
                    <FormControl>
                      <Autocomplete
                        options={
                          curriculumList?.map(curriculum => ({
                            value: curriculum.id,
                            label: `${curriculum.program.name} - ${curriculum.effectivity}`,
                            program: curriculum.program.name,
                            effectivity: curriculum.effectivity,
                          })) || []
                        }
                        value={field.value}
                        onValueChange={field.onChange}
                        placeholder={isLoadingCurriculum ? "Loading..." : "Search curriculum..."}
                        searchPlaceholder="Type to search curriculum..."
                        emptyText="No curriculum found."
                        disabled={isLoadingCurriculum}
                        loading={isLoadingCurriculum}
                        renderOption={(option) => (
                          <div className="flex flex-col">
                            <span className="font-medium">{option.program}</span>
                            <span className="text-sm text-muted-foreground">{option.effectivity}</span>
                          </div>
                        )}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Course Details Section */}
            <div className="space-y-4">
              {/* Subject Selection field */}
              <FormField
                control={form.control}
                name="subjectId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <FormControl>
                      <Autocomplete
                        options={
                          subjects?.map(subject => ({
                            value: subject.id,
                            label: `${subject.code} - ${subject.name}`,
                            code: subject.code,
                            name: subject.name,
                          })) || []
                        }
                        value={field.value}
                        onValueChange={field.onChange}
                        placeholder={isLoadingSubjects ? "Loading..." : "Search subject..."}
                        searchPlaceholder="Type to search subject..."
                        emptyText="No subject found."
                        disabled={isLoadingSubjects}
                        loading={isLoadingSubjects}
                        renderOption={(option) => (
                          <div className="flex flex-col">
                            <span className="font-medium">{option.label}</span>
                          </div>
                        )}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Type</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select course type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {COURSE_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="ACTIVE">Active</SelectItem>
                          <SelectItem value="INACTIVE">Inactive</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="yearLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Year Level (Optional)</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select year level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(YearLevelLabels).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="semester"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Semester (Optional)</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select semester" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(SemesterLabels).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}