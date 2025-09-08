"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect } from "react";
import { Loader2, Info } from "lucide-react";
import type { CourseData } from "../data/schema";
import { YearLevelLabels, SemesterLabels } from "@/lib/constants/enums";
import { useCurriculumList } from "@/app/dashboard/sections/hooks/use-curriculum-list";
import { useSubjectsByCurriculum } from "@/app/dashboard/subjects/hooks/use-subjects";
import { Autocomplete } from "@/components/ui/autocomplete";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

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
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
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
  code: z.string().min(1, "Course code is required").max(50, "Code must not exceed 50 characters"),
  name: z.string().min(1, "Course name is required").max(200, "Name must not exceed 200 characters"),
  curriculumId: z.string().min(1, "Curriculum is required"),
  // New multiple subjects support
  subjectIds: z.array(z.string()).min(1, "At least one subject is required"),
  yearLevel: z.string().optional(),
  semester: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  // Display calculated totals (read-only)
  totalLec: z.number().optional(),
  totalLab: z.number().optional(),
  totalPrep: z.number().optional(),
  totalUnits: z.number().optional(),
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

  // Only fetch data when dialog is open
  const { data: curriculumList = [], isLoading: isLoadingCurriculum } = useCurriculumList({ enabled: open });
  
  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: course.id,
      code: course.code || "",
      name: course.name || "",
      curriculumId: course.curriculumId || course.curriculum?.id || "",
      subjectIds: course.subjectIds || (course.subjectId ? [course.subjectId] : []),
      yearLevel: course.yearLevel || "",
      semester: course.semester || "",
      status: (course.status || "ACTIVE") as "ACTIVE" | "INACTIVE",
      totalLec: course.totalLec || course.lec || 0,
      totalLab: course.totalLab || course.lab || 0,
      totalPrep: course.totalPrep || course.prep || 0,
      totalUnits: course.totalUnits || (course.units ? parseInt(course.units) : 0),
    },
  });

  // Update form values when course changes
  useEffect(() => {
    // Get subject IDs from multiple sources (new subjects array, legacy subject, or subjectIds)
    let subjectIds: string[] = [];
    if (course.subjectIds && course.subjectIds.length > 0) {
      subjectIds = course.subjectIds;
    } else if (course.subjects && course.subjects.length > 0) {
      subjectIds = course.subjects.map(s => s.id);
    } else if (course.subjectId) {
      subjectIds = [course.subjectId];
    } else if (course.subject?.id) {
      subjectIds = [course.subject.id];
    }
    
    form.reset({
      id: course.id,
      code: course.code || "",
      name: course.name || "",
      curriculumId: course.curriculumId || course.curriculum?.id || "",
      subjectIds: subjectIds,
      yearLevel: course.yearLevel || "",
      semester: course.semester || "",
      status: (course.status || "ACTIVE") as "ACTIVE" | "INACTIVE",
      totalLec: course.totalLec || course.lec || 0,
      totalLab: course.totalLab || course.lab || 0,
      totalPrep: course.totalPrep || course.prep || 0,
      totalUnits: course.totalUnits || (course.units ? parseInt(course.units) : 0),
    });
  }, [form, course]);

  // Watch for curriculum and subject changes
  const selectedCurriculumId = form.watch("curriculumId");
  const selectedSubjectIds = form.watch("subjectIds");
  
  // Fetch subjects based on selected curriculum
  const { data: subjects, isLoading: isLoadingSubjects } = useSubjectsByCurriculum(selectedCurriculumId, { enabled: open });
  
  // Clear subject selection when curriculum changes (but not on initial load)
  useEffect(() => {
    const originalCurriculumId = course.curriculumId || course.curriculum?.id;
    if (open && selectedCurriculumId && selectedCurriculumId !== originalCurriculumId && selectedSubjectIds.length > 0) {
      // Clear subjects when curriculum changes from the original
      form.setValue("subjectIds", []);
    }
  }, [selectedCurriculumId, open, course.curriculumId, course.curriculum?.id, form, selectedSubjectIds.length]);
  
  useEffect(() => {
    if (selectedSubjectIds && selectedSubjectIds.length > 0 && subjects) {
      const selectedSubjects = subjects.filter(s => selectedSubjectIds.includes(s.id));
      
      // Calculate totals from all selected subjects
      const totalLec = selectedSubjects.reduce((sum, subject) => sum + (subject.lec || 0), 0);
      const totalLab = selectedSubjects.reduce((sum, subject) => sum + (subject.lab || 0), 0);
      const totalPrep = selectedSubjects.reduce((sum, subject) => sum + (subject.prep || 0), 0);
      const totalUnits = selectedSubjects.reduce((sum, subject) => sum + (subject.units || 0), 0);
      
      // Update form with calculated totals
      form.setValue("totalLec", totalLec);
      form.setValue("totalLab", totalLab);
      form.setValue("totalPrep", totalPrep);
      form.setValue("totalUnits", totalUnits);
    } else {
      // Clear fields when no subjects are selected
      form.setValue("totalLec", 0);
      form.setValue("totalLab", 0);
      form.setValue("totalPrep", 0);
      form.setValue("totalUnits", 0);
    }
  }, [selectedSubjectIds, subjects, form]);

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
            {/* Course Code */}
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Course Code</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g., MATH101, CS201"
                      maxLength={50}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Course Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Course Name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g., Introduction to Computer Science"
                      maxLength={200}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
              {/* Multiple Subjects Selection field */}
              <FormField
                control={form.control}
                name="subjectIds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subjects</FormLabel>
                    <FormDescription>
                      Select one or more subjects. The course load will be calculated from all selected subjects.
                    </FormDescription>
                    <FormControl>
                      <div className="space-y-2">
                        {!selectedCurriculumId ? (
                          <div className="text-sm text-muted-foreground">Please select a curriculum first</div>
                        ) : isLoadingSubjects ? (
                          <div className="text-sm text-muted-foreground">Loading subjects...</div>
                        ) : !subjects || subjects.length === 0 ? (
                          <div className="text-sm text-muted-foreground">No subjects found for this curriculum</div>
                        ) : (
                          <div className="max-h-48 overflow-y-auto border rounded-md p-3 space-y-2">
                            {subjects.map((subject) => {
                              const isChecked = field.value?.includes(subject.id) || false;
                              return (
                                <div key={subject.id} className="flex items-start space-x-2">
                                  <Checkbox
                                    id={`subject-${subject.id}`}
                                    checked={isChecked}
                                    onCheckedChange={(checked) => {
                                      const currentValues = field.value || [];
                                      if (checked) {
                                        field.onChange([...currentValues, subject.id]);
                                      } else {
                                        field.onChange(currentValues.filter(id => id !== subject.id));
                                      }
                                    }}
                                  />
                                  <div className="flex-1">
                                    <label 
                                      htmlFor={`subject-${subject.id}`}
                                      className="text-sm font-medium cursor-pointer"
                                    >
                                      {subject.code} - {subject.name}
                                    </label>
                                    <div className="text-xs text-muted-foreground">
                                      {subject.lec || 0} lec, {subject.lab || 0} lab, {subject.prep || 0} prep, {subject.units || 0} units
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        
                        {/* Display selected subjects */}
                        {field.value && field.value.length > 0 && subjects && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {field.value.map((subjectId) => {
                              const subject = subjects.find(s => s.id === subjectId);
                              return subject ? (
                                <Badge key={subjectId} variant="secondary" className="text-xs">
                                  {subject.code}
                                </Badge>
                              ) : null;
                            })}
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Display calculated totals when subjects are selected */}
              {selectedSubjectIds && selectedSubjectIds.length > 0 && (
                <div className="rounded-lg border p-4 bg-muted/10">
                  <div className="flex items-center gap-2 mb-3">
                    <Info className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Course totals calculated from {selectedSubjectIds.length} selected subject(s):
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    <FormField
                      control={form.control}
                      name="totalLec"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Lecture Hours</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              value={field.value || 0}
                              disabled
                              className="bg-muted"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="totalLab"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Lab Hours</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              value={field.value || 0}
                              disabled
                              className="bg-muted"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="totalPrep"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Prep Hours</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              value={field.value || 0}
                              disabled
                              className="bg-muted"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="totalUnits"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Units</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              value={field.value || 0}
                              disabled
                              className="bg-muted"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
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