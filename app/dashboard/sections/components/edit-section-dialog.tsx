"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import React, { useEffect, useMemo } from "react";
import { Loader2 } from "lucide-react";
import type {
  SectionData,
  SectionFormData,
  Semester,
  YearLevel,
  Status,
} from "../data/schema";
import { useCurriculumList } from "../hooks/use-curriculum-list";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import { useProgramAdminsByCurriculum } from "../hooks/use-program-admins";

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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Autocomplete } from "@/components/ui/autocomplete";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";

// Define the form schema
const formSchema = z.object({
  id: z.string(),
  curriculumId: z.string().min(1, "Curriculum is required"),
  academicYear: z
    .string()
    .min(1, "Academic year is required")
    .regex(/^\d{4}-\d{4}$/, "Academic year must be in format YYYY-YYYY"),
  semester: z.enum([
    "FIRST_SEMESTER",
    "SECOND_SEMESTER",
    "SUMMER",
    "INTERSESSION",
  ]),
  yearLevel: z.enum([
    "FIRST_YEAR",
    "SECOND_YEAR",
    "THIRD_YEAR",
    "FOURTH_YEAR",
    "FIFTH_YEAR",
    "GRADE_11",
    "GRADE_12",
  ]),
  name: z.string().min(2, "Name must be at least 2 characters"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  createdById: z.string().min(1, "Program Administrator is required"),
});

type FormValues = z.infer<typeof formSchema>;

interface EditSectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  section: SectionData;
  onSave: (data: SectionFormData & { id: string }) => void;
  isLoading?: boolean;
}

export function EditSectionDialog({
  open,
  onOpenChange,
  section,
  onSave,
  isLoading = false,
}: EditSectionDialogProps) {
  // Fetch curriculum list
  const { data: curriculumList, isLoading: isLoadingCurriculum } =
    useCurriculumList();

  // Fetch effectivity years
  const { data: effectivityYears = [], isLoading: isLoadingYears } = useActiveEffectivityYears();
  
  // Remove duplicate curricula based on display label
  const uniqueCurriculumOptions = React.useMemo(() => {
    if (!curriculumList) return [];

    const seen = new Map();
    return curriculumList
      .map(curriculum => {
        const label = `${curriculum.program.name} - ${curriculum.effectivity}`;
        const option = {
          value: curriculum.id,
          label,
          program: curriculum.program.name,
          effectivity: curriculum.effectivity,
        };

        // Only keep the first occurrence of each unique label
        if (!seen.has(label)) {
          seen.set(label, option);
          return option;
        }
        return null;
      })
      .filter(Boolean)
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [curriculumList]);

  // Prepare academic year options for Combobox
  const academicYearOptions: ComboboxOption[] = useMemo(() => {
    const options: ComboboxOption[] = [];

    // Add current value if it exists and is not in the effectivity years
    if (section.academicYear &&
        (!effectivityYears || !effectivityYears.some(y => y.yearRange === section.academicYear))) {
      options.push({
        value: section.academicYear,
        label: section.academicYear,
      });
    }

    // Add effectivity years from API
    if (effectivityYears && effectivityYears.length > 0) {
      effectivityYears.forEach((year) => {
        options.push({
          value: year.yearRange,
          label: year.yearRange,
          description: year.description,
          isCurrent: year.isCurrent,
        });
      });
    } else {
      // Fallback to generated options if API is not available
      const currentYear = new Date().getFullYear();
      [
        `${currentYear - 1}-${currentYear}`,
        `${currentYear}-${currentYear + 1}`,
        `${currentYear + 1}-${currentYear + 2}`,
      ].forEach(range => {
        if (range !== section.academicYear) { // Don't duplicate if already added
          options.push({ value: range, label: range });
        }
      });
    }

    return options;
  }, [effectivityYears, section.academicYear]);

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: section.id,
      curriculumId: section.curriculumId || section.curriculum?.id || "",
      academicYear: section.academicYear,
      semester: section.semester,
      yearLevel: section.yearLevel,
      name: section.name,
      status: section.status,
      createdById: section.createdById || "",
    },
  });

  // Get selected curriculum ID for fetching program admins
  const selectedCurriculumId = form.watch("curriculumId");

  // Fetch program administrators based on selected curriculum
  const { data: programAdmins = [], isLoading: isLoadingProgramAdmins } = useProgramAdminsByCurriculum(selectedCurriculumId);

  // Update form values when section changes
  useEffect(() => {
    form.reset({
      id: section.id,
      curriculumId: section.curriculumId || section.curriculum?.id || "",
      academicYear: section.academicYear,
      semester: section.semester,
      yearLevel: section.yearLevel,
      name: section.name,
      status: section.status,
      createdById: section.createdById || "",
    });
  }, [form, section]);

  // Handle form submission
  function onSubmit(values: FormValues) {
    onSave(values as SectionFormData & { id: string });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Edit Section</DialogTitle>
          <DialogDescription>
            Update the details for this academic section.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="curriculumId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Curriculum</FormLabel>
                  <FormControl>
                    <Autocomplete
                      options={uniqueCurriculumOptions}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder={
                        isLoadingCurriculum
                          ? "Loading..."
                          : "Search curriculum..."
                      }
                      searchPlaceholder="Type to search curriculum..."
                      emptyText="No curriculum found."
                      disabled={isLoadingCurriculum}
                      loading={isLoadingCurriculum}
                      renderOption={(option) => (
                        <div className="flex flex-col">
                          <span className="font-medium">{option.program}</span>
                          <span className="text-sm text-muted-foreground">
                            {option.effectivity}
                          </span>
                        </div>
                      )}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="academicYear"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Academic Year</FormLabel>
                  <FormControl>
                    <Combobox
                      options={academicYearOptions}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder="Select academic year"
                      searchPlaceholder="Search years..."
                      emptyText="No academic year found"
                      className="w-full"
                      renderOption={(option) => (
                        <div className="flex items-center justify-between w-full">
                          <span>{option.label}</span>
                          {option.isCurrent && (
                            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                              Current
                            </span>
                          )}
                        </div>
                      )}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="semester"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Semester</FormLabel>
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
                      <SelectItem value="FIRST_SEMESTER">
                        First Semester
                      </SelectItem>
                      <SelectItem value="SECOND_SEMESTER">
                        Second Semester
                      </SelectItem>
                      <SelectItem value="SUMMER">Summer</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="yearLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Year Level</FormLabel>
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
                      <SelectItem value="FIRST_YEAR">First Year</SelectItem>
                      <SelectItem value="SECOND_YEAR">Second Year</SelectItem>
                      <SelectItem value="THIRD_YEAR">Third Year</SelectItem>
                      <SelectItem value="FOURTH_YEAR">Fourth Year</SelectItem>
                      <SelectItem value="FIFTH_YEAR">Fifth Year</SelectItem>
                      <SelectItem value="GRADE_11">Grade 11</SelectItem>
                      <SelectItem value="GRADE_12">Grade 12</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Section Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedCurriculumId && (
              <FormField
                control={form.control}
                name="createdById"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Program Administrator</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={isLoadingProgramAdmins}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={isLoadingProgramAdmins ? "Loading..." : "Select program administrator"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {programAdmins.length === 0 ? (
                          <div className="py-2 px-2 text-sm text-muted-foreground text-center">
                            No program administrators available
                          </div>
                        ) : (
                          programAdmins.map((admin) => (
                            <SelectItem key={admin.id} value={admin.id}>
                              {admin.firstName} {admin.lastName} ({admin.email})
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    {!isLoadingProgramAdmins && programAdmins.length === 0 && (
                      <p className="text-sm text-destructive mt-1">
                        No program administrators found for this curriculum's institute
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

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

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading || (selectedCurriculumId && programAdmins.length === 0)}
                title={selectedCurriculumId && programAdmins.length === 0 ? "No program administrators available for the selected curriculum" : ""}
              >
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
