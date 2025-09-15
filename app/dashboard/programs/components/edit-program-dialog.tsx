"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import type { ProgramData, UpdateProgramRequest } from "../data/schema";
import { useInstitutes } from "../hooks/use-institutes";
import { useProgramDirectors } from "../hooks/use-program-directors";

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

// Define the form schema
const formSchema = z.object({
  id: z.string(),
  instituteId: z.string().min(1, "Institute is required"),
  shortName: z
    .string()
    .min(2, "Short name must be at least 2 characters")
    .max(10, "Short name must be at most 10 characters"),
  name: z.string().min(3, "Name must be at least 3 characters"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  focalPerson: z.string().min(1, "Focal person is required"),
});

type FormValues = z.infer<typeof formSchema>;

interface EditProgramDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  program: ProgramData;
  onSave: (program: UpdateProgramRequest) => void;
  isLoading?: boolean;
}

export function EditProgramDialog({
  open,
  onOpenChange,
  program,
  onSave,
  isLoading = false,
}: EditProgramDialogProps) {
  const { data: institutes, isLoading: institutesLoading } = useInstitutes();
  const { 
    data: programDirectors, 
    isLoading: directorsLoading,
    error: directorsError 
  } = useProgramDirectors();

  // Debug logging
  useEffect(() => {
    if (programDirectors) {
      console.log("Program Directors in edit dialog:", programDirectors);
    }
    if (directorsError) {
      console.error("Error loading program directors in edit dialog:", directorsError);
    }
  }, [programDirectors, directorsError]);
  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: program.id,
      instituteId: program.institute?.id || program.instituteId || "",
      shortName: program.shortName,
      name: program.name,
      status: program.status?.toUpperCase() as "ACTIVE" | "INACTIVE",
      focalPerson: program.focalPerson,
    },
  });

  // Update form values when program changes
  useEffect(() => {
    form.reset({
      id: program.id,
      instituteId: program.institute?.id || program.instituteId || "",
      shortName: program.shortName,
      name: program.name,
      status: program.status?.toUpperCase() as "ACTIVE" | "INACTIVE",
      focalPerson: program.focalPerson,
    });
  }, [form, program]);

  // Handle form submission
  function onSubmit(values: FormValues) {
    onSave(values);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="mx-4 sm:max-w-[650px] md:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Edit Program</DialogTitle>
          <DialogDescription>
            Update the details for this academic program.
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
              name="instituteId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Office (Institute)</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={institutesLoading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={institutesLoading ? "Loading institutes..." : "Select an institute"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {institutes?.map((institute) => (
                        <SelectItem key={institute.id} value={institute.id}>
                          {institute.shortName} - {institute.name}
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
              name="shortName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Short Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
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
                    <Input {...field} />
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
            <FormField
              control={form.control}
              name="focalPerson"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Program Administrator</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={directorsLoading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue 
                          placeholder={
                            directorsLoading 
                              ? "Loading directors..." 
                              : directorsError
                              ? "Error loading directors"
                              : programDirectors && programDirectors.length === 0
                              ? "No program directors available"
                              : "Select a program administrator"
                          } 
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {programDirectors && programDirectors.length > 0 ? (
                        programDirectors.map((director) => (
                          <SelectItem key={director.id} value={director.id}>
                            {director.name}
                          </SelectItem>
                        ))
                      ) : (
                        !directorsLoading && (
                          <SelectItem value="no-directors" disabled>
                            {directorsError ? "Error loading directors" : "No program directors found"}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                  {directorsError && (
                    <p className="text-sm text-red-500 mt-1">
                      Error loading program directors. Please try again.
                    </p>
                  )}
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
