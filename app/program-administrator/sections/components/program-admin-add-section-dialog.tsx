"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import React, { useEffect, useMemo } from "react";
import { Loader2 } from "lucide-react";
import type {
  SectionFormData,
  Semester,
  YearLevel,
  Status,
} from "@/app/dashboard/sections/data/schema";
import { useProgramAdminCurriculums } from "../../hooks/use-program-admin-options";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";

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
  curriculumId: z.string().min(1, "Curriculum is required"),
  academicYear: z
    .string()
    .min(1, "Academic year is required")
    .regex(/^\d{4}-\d{4}$/, "Academic year must be in format YYYY-YYYY"),
  semester: z.enum(["FIRST_SEMESTER", "SECOND_SEMESTER", "SUMMER"]),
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
});

type FormValues = z.infer<typeof formSchema>;

interface ProgramAdminAddSectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (section: SectionFormData) => void;
  isLoading?: boolean;
}

export function ProgramAdminAddSectionDialog({
  open,
  onOpenChange,
  onAdd,
  isLoading = false,
}: ProgramAdminAddSectionDialogProps) {
  // Use the hook to fetch curriculums - only fetch when dialog is open
  const { data: curriculumList = [], isLoading: isLoadingCurriculum } =
    useProgramAdminCurriculums(open);

  // Fetch effectivity years
  const { data: effectivityYears = [], isLoading: isLoadingYears } = useActiveEffectivityYears();

  // Debug logging
  useEffect(() => {
    if (open) {
      console.log("Dialog opened - Curriculum List:", curriculumList);
    }
  }, [open, curriculumList]);

  // Remove duplicate curricula based on display label
  const uniqueCurriculumOptions = React.useMemo(() => {
    if (!curriculumList || !Array.isArray(curriculumList)) {
      console.log("Curriculum list is not an array or is empty");
      return [];
    }

    const seen = new Map();
    const options = curriculumList
      .map((curriculum) => {
        // Handle different possible data structures
        const programName =
          curriculum.programName || curriculum.program?.name || curriculum.name;
        const effectivity = curriculum.effectivity;

        if (!programName || !effectivity) {
          console.warn("Skipping curriculum due to missing data:", curriculum);
          return null;
        }

        const label = `${programName} - ${effectivity}`;
        const option = {
          value: curriculum.id,
          label,
          program: programName,
          effectivity: effectivity,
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

    return options;
  }, [curriculumList]);

  // Prepare academic year options for Combobox
  const academicYearOptions: ComboboxOption[] = useMemo(() => {
    // If we have effectivity years from API, use them
    if (effectivityYears && effectivityYears.length > 0) {
      return effectivityYears.map((year) => ({
        value: year.yearRange,
        label: year.yearRange,
        description: year.description,
        isCurrent: year.isCurrent,
      }));
    }

    // Fallback to generated options if API is not available
    const currentYear = new Date().getFullYear();
    return [
      { value: `${currentYear - 1}-${currentYear}`, label: `${currentYear - 1}-${currentYear}` },
      { value: `${currentYear}-${currentYear + 1}`, label: `${currentYear}-${currentYear + 1}` },
      { value: `${currentYear + 1}-${currentYear + 2}`, label: `${currentYear + 1}-${currentYear + 2}` },
    ];
  }, [effectivityYears]);

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      curriculumId: "",
      academicYear: "", // Will be set from effectivity years
      semester: "FIRST_SEMESTER" as Semester,
      yearLevel: "FIRST_YEAR" as YearLevel,
      name: "",
      status: "ACTIVE" as Status,
    },
  });

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open, form]);

  // Handle form submission
  function onSubmit(values: FormValues) {
    onAdd(values as SectionFormData);
    // Don't reset form here - let the parent handle it on success
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Add New Section</DialogTitle>
          <DialogDescription>
            Enter the details for the new academic section. Only curricula from
            your institute are available.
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
                          ? "Loading curricula..."
                          : uniqueCurriculumOptions.length > 0
                          ? `Select from ${uniqueCurriculumOptions.length} curriculum(s)...`
                          : "No curricula available"
                      }
                      searchPlaceholder="Type to search curriculum..."
                      emptyText="No curriculum found."
                      disabled={
                        isLoadingCurriculum ||
                        uniqueCurriculumOptions.length === 0
                      }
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
                    <Input placeholder="BSIT 1A" {...field} />
                  </FormControl>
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
                Add Section
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
