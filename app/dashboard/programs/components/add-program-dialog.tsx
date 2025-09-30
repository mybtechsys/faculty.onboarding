"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import type { ProgramData, CreateProgramRequest } from "../data/schema";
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

interface AddProgramDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (program: CreateProgramRequest) => void;
  isLoading?: boolean;
}

export function AddProgramDialog({
  open,
  onOpenChange,
  onAdd,
  isLoading = false,
}: AddProgramDialogProps) {
  const { data: institutes, isLoading: institutesLoading } = useInstitutes();
  const { 
    data: programDirectors, 
    isLoading: directorsLoading,
    error: directorsError 
  } = useProgramDirectors();

  // Debug logging
  useEffect(() => {
    if (programDirectors) {
      console.log("Program Directors in component:", programDirectors);
    }
    if (directorsError) {
      console.error("Error loading program directors:", directorsError);
    }
  }, [programDirectors, directorsError]);

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      instituteId: "",
      shortName: "",
      name: "",
      status: "ACTIVE",
      focalPerson: "",
    },
  });

  // Reset form when dialog closes1
  useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open, form]);

  // Handle form submission
  function onSubmit(values: FormValues) {
    onAdd(values);
    // Don't reset form here - let the parent handle it on success
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="mx-4 sm:max-w-[650px] md:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Add New Program</DialogTitle>
          <DialogDescription>
            Enter the details for the new academic program.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                    <Input placeholder="BSIT" {...field} />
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
                    <Input placeholder="Information Technology" {...field} />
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
              <Button type="submit" disabled={isLoading} data-testid="dialog-add-program-button">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Program
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
