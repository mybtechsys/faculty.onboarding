"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useMemo } from "react";
import { Loader2 } from "lucide-react";
import type { CurriculumData } from "../data/schema";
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
import { Input } from "@/components/ui/input";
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
  id: z.string(),
  programId: z.string().min(1, "Program is required"),
  effectivity: z.string().min(1, "Curriculum Year is required"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

type FormValues = z.infer<typeof formSchema>;

interface EditCurriculumDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  curriculum: CurriculumData;
  onSave: (curriculum: CurriculumData) => void;
  isLoading?: boolean;
}

export function EditCurriculumDialog({
  open,
  onOpenChange,
  curriculum,
  onSave,
  isLoading = false,
}: EditCurriculumDialogProps) {
  const { data: programs = [] } = usePrograms();
  const { data: effectivityYears = [], isLoading: isLoadingYears } = useActiveEffectivityYears();

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: curriculum.id,
      programId: curriculum.program?.id || "",
      effectivity: curriculum.effectivity,
      status: (curriculum.status?.toUpperCase() as "ACTIVE" | "INACTIVE") || "ACTIVE",
    },
  });

  // Update form values when curriculum changes
  useEffect(() => {
    form.reset({
      id: curriculum.id,
      programId: curriculum.program?.id || "",
      effectivity: curriculum.effectivity,
      status: (curriculum.status?.toUpperCase() as "ACTIVE" | "INACTIVE") || "ACTIVE",
    });
  }, [form, curriculum]);

  // Handle form submission
  function onSubmit(values: FormValues) {
    const selectedProgram = programs.find(p => p.id === values.programId);
    if (selectedProgram) {
      onSave({
        ...curriculum,
        id: values.id,
        program: {
          id: values.programId,
          name: selectedProgram.name,
        },
        effectivity: values.effectivity,
        status: values.status,
      });
    }
  }

  // Prepare effectivity year options for Combobox
  const effectivityOptions: ComboboxOption[] = useMemo(() => {
    // Start with current curriculum's effectivity if it's not in the list
    const options: ComboboxOption[] = [];

    // Add current value if it exists and is not in the effectivity years
    if (curriculum.effectivity &&
        (!effectivityYears || !effectivityYears.some(y => y.yearRange === curriculum.effectivity))) {
      options.push({
        value: curriculum.effectivity,
        label: curriculum.effectivity,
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
        `${currentYear - 2}-${currentYear - 1}`,
        `${currentYear - 1}-${currentYear}`,
        `${currentYear}-${currentYear + 1}`,
        `${currentYear + 1}-${currentYear + 2}`,
      ].forEach(range => {
        if (range !== curriculum.effectivity) { // Don't duplicate if already added
          options.push({ value: range, label: range });
        }
      });
    }

    return options;
  }, [effectivityYears, curriculum.effectivity]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Curriculum</DialogTitle>
          <DialogDescription>
            Update the details for this academic curriculum.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ID</FormLabel>
                  <FormControl>
                    <Input {...field} disabled />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="programId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Program</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select program" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {programs.map((program) => (
                        <SelectItem key={program.id} value={program.id}>
                          {program.name}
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
                    value={field.value}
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
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
