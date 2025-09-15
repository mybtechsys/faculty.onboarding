"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import React from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import type { SubjectData, CreateSubjectRequest } from "../data/schema";
import type { CurriculumData } from "@/lib/types/api";
import { YearLevelLabels, SemesterLabels } from "@/lib/constants/enums";

// Define the form schema
const formSchema = z.object({
  curriculumId: z.string().min(1, "Curriculum is required"),
  code: z.string().min(1, "Subject code is required"),
  name: z.string().min(1, "Subject name is required"),
  description: z.string().optional().default(""),
  yearLevel: z.string().optional(),
  semester: z.string().optional(),
  units: z.coerce.number().min(0, "Units must be greater than or equal to 0"),
  lec: z.coerce.number().min(0, "Lecture hours must be greater than or equal to 0"),
  lab: z.coerce.number().min(0, "Laboratory hours must be greater than or equal to 0"),
  prep: z.coerce.number().min(0, "Preparatory hours must be greater than or equal to 0"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

type SubjectFormData = z.infer<typeof formSchema>;

interface SubjectFormProps {
  subject?: SubjectData;
  onSubmit: (data: any) => void;
  curriculums?: CurriculumData[];
}

export function SubjectForm({ subject, onSubmit, curriculums = [] }: SubjectFormProps) {
  const form = useForm<SubjectFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      curriculumId: subject?.curriculumId || "",
      code: subject?.code || "",
      name: subject?.name || "",
      description: subject?.description || "",
      yearLevel: subject?.yearLevel || "",
      semester: subject?.semester || "",
      units: subject?.units || 0,
      lec: subject?.lec || 0,
      lab: subject?.lab || 0,
      prep: subject?.prep || 0,
      status: subject?.status || "ACTIVE",
    },
  });

  // Prepare curriculum options for Combobox
  const curriculumOptions: ComboboxOption[] = React.useMemo(() => {
    return curriculums.map((curriculum) => ({
      value: curriculum.id,
      label: `${curriculum.program?.name || "Unknown Program"} - ${curriculum.effectivity}`,
      programName: curriculum.program?.name || "",
      effectivity: curriculum.effectivity,
    }));
  }, [curriculums]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {curriculums.length > 0 && (
          <FormField
            control={form.control}
            name="curriculumId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Curriculum <span className="text-red-500">*</span></FormLabel>
                <FormControl>
                  <Combobox
                    options={curriculumOptions}
                    value={field.value}
                    onValueChange={field.onChange}
                    placeholder="Select a curriculum"
                    searchPlaceholder="Search curriculum..."
                    emptyText="No curriculum found"
                    className="w-full"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Code</FormLabel>
              <FormControl>
                <Input placeholder="e.g., CS101" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Introduction to Computer Science" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Enter subject description..."
                  className="resize-none"
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="yearLevel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Year Level</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value || ""}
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
                <FormLabel>Semester</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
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

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="units"
            render={({ field }) => (
              <FormItem>
                <FormLabel>No. of Units</FormLabel>
                <FormControl>
                  <Input type="number" min="0" placeholder="0" {...field} />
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
                <Select onValueChange={field.onChange} defaultValue={field.value}>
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

        <div className="grid grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="lec"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Lecture Hours</FormLabel>
                <FormControl>
                  <Input type="number" min="0" placeholder="0" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="lab"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Laboratory Hours</FormLabel>
                <FormControl>
                  <Input type="number" min="0" placeholder="0" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="prep"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Preparatory Hours</FormLabel>
                <FormControl>
                  <Input type="number" min="0" placeholder="0" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </form>
    </Form>
  );
}