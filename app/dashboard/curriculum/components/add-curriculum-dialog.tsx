"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState, useEffect, useMemo } from "react";
import { Loader2 } from "lucide-react";
import type { CurriculumFormData } from "../data/schema";
import { usePrograms } from "@/app/dashboard/programs/hooks/use-programs";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";

// Define the form schema
const formSchema = z.object({
  programId: z.string().min(1, "Program is required"),
  effectivity: z.string().min(1, "Curriculum Year is required"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

type FormValues = z.infer<typeof formSchema>;

interface AddCurriculumDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (curriculum: CurriculumFormData) => void;
  isLoading?: boolean;
}

export function AddCurriculumDialog({
  open,
  onOpenChange,
  onAdd,
  isLoading = false,
}: AddCurriculumDialogProps) {
  const { data: programs = [], isLoading: isLoadingPrograms, error: programsError } = usePrograms();
  const { data: effectivityYears = [], isLoading: isLoadingYears } = useActiveEffectivityYears();

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      programId: "",
      effectivity: "",
      status: "ACTIVE",
    },
  });

  // Handle form submission
  function onSubmit(values: FormValues) {
    onAdd(values);
    // Don't reset form here - let the parent handle it on success
  }

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open, form]);

  // Prepare effectivity year options for Combobox
  const effectivityOptions: ComboboxOption[] = useMemo(() => {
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Curriculum</DialogTitle>
          <DialogDescription>
            Enter the details for the new academic curriculum.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="programId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Program</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select program" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-[200px] overflow-y-auto">
                      {isLoadingPrograms ? (
                        <SelectItem value="loading" disabled>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                          Loading programs...
                        </SelectItem>
                      ) : programs && programs.length > 0 ? (
                        programs.map((program) => (
                          <SelectItem key={program.id} value={program.id}>
                            {program.name}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no-programs" disabled>
                          No programs available. Please create a program first.
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="effectivity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Curriculum Year</FormLabel>
                  <FormControl>
                    <Combobox
                      options={effectivityOptions}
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
                Add Curriculum
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
