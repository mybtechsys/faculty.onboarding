"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState, useEffect } from "react";
import { Loader2, HelpCircle } from "lucide-react";
import type { CreateFacultyRequest } from "../data/schema";
import { useInstituteOptions } from "@/app/dashboard/schedule/hooks/use-dropdown-options";
import { useProgramDirectors } from "../hooks";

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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// Define the form schema
const formSchema = z.object({
  email: z.string().email("Invalid email address"),
  institutePrimaryId: z.string().min(1, "Primary institute is required"),
  type: z.enum([
    "FULL_TIME",
    "PART_TIME",
    "GUEST_LECTURER",
    "PERMANENT",
    "CASUAL",
  ]),
  designation: z.enum([
    "PRESIDENT",
    "VICE_PRESIDENT",
    "EXECUTIVE_ASSISTANT",
    "ADMINISTRATIVE_ASSISTANT",
    "DEAN",
    "PROGRAM_DIRECTOR",
    "SUBJECT_COORDINATOR",
    "PRINCIPAL",
    "ASSISTANT_PRINCIPAL",
    "ACCOUNTANT",
    "CASHIER",
    "REGISTRAR",
    "HEAD",
    "STAFF",
    "FACULTY",
    "SYSTEM_ADMINISTRATOR",
    "SYSTEM_ENCODER",
  ]),
  degreeLevel: z.enum([
    "DOCTORATE_DEGREE",
    "MASTERS_DEGREE",
    "UNDERGRADUATE_DIPLOMA",
  ]),
  name: z.string().min(3, "Name must be at least 3 characters"),
  citation: z.string().min(1, "Citation is required"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  reportsTo: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface AddFacultyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (faculty: CreateFacultyRequest) => void;
  isLoading?: boolean;
}

export function AddFacultyDialog({
  open,
  onOpenChange,
  onAdd,
  isLoading = false,
}: AddFacultyDialogProps) {
  // Fetch institutes data
  const { data: institutes = [], isLoading: isLoadingInstitutes } =
    useInstituteOptions();

  // Fetch program directors for "Reports To" field
  const { 
    data: programDirectors = [], 
    isLoading: isLoadingProgramDirectors,
    error: directorsError 
  } = useProgramDirectors();
  


  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      institutePrimaryId: "",
      type: "FULL_TIME",
      designation: "PRESIDENT",
      degreeLevel: "DOCTORATE_DEGREE",
      name: "",
      citation: "",
      status: "ACTIVE",
      reportsTo: undefined,
    },
  });

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open]); // Remove form from dependencies to prevent infinite loop

  // Handle form submission
  function onSubmit(values: FormValues) {
    // Convert "none" to undefined for reportsTo field
    const submitData = {
      ...values,
      reportsTo: values.reportsTo === "none" ? undefined : values.reportsTo
    };
    onAdd(submitData);
    // Don't reset form here - let the parent handle it on success
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add New Faculty Member</DialogTitle>
          <DialogDescription>
            Enter the details for the new faculty member.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Dr. Alan Turing" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="alan.turing@university.edu"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="institutePrimaryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Institute</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select primary office" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {isLoadingInstitutes ? (
                          <SelectItem value="loading" disabled>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                            Loading institutes...
                          </SelectItem>
                        ) : institutes.length > 0 ? (
                          institutes.map((institute) => (
                            <SelectItem key={institute.value} value={institute.value}>
                              {institute.label}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-institutes" disabled>
                            No institutes available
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
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select faculty type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="FULL_TIME">Full-time</SelectItem>
                        <SelectItem value="PART_TIME">Part-time</SelectItem>
                        <SelectItem value="GUEST_LECTURER">
                          Guest Lecturer
                        </SelectItem>
                        <SelectItem value="PERMANENT">Permanent</SelectItem>
                        <SelectItem value="CASUAL">Casual</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="designation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Designation</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select designation" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="PRESIDENT">President</SelectItem>
                        <SelectItem value="VICE_PRESIDENT">
                          Vice President
                        </SelectItem>
                        <SelectItem value="EXECUTIVE_ASSISTANT">
                          Executive Assistant
                        </SelectItem>
                        <SelectItem value="ADMINISTRATIVE_ASSISTANT">
                          Administrative Assistant
                        </SelectItem>
                        <SelectItem value="DEAN">Dean</SelectItem>
                        <SelectItem value="PROGRAM_DIRECTOR">
                          Program Director
                        </SelectItem>
                        <SelectItem value="SUBJECT_COORDINATOR">
                          Subject Coordinator
                        </SelectItem>
                        <SelectItem value="PRINCIPAL">Principal</SelectItem>
                        <SelectItem value="ASSISTANT_PRINCIPAL">
                          Assistant Principal
                        </SelectItem>
                        <SelectItem value="ACCOUNTANT">Accountant</SelectItem>
                        <SelectItem value="CASHIER">Cashier</SelectItem>
                        <SelectItem value="REGISTRAR">Registrar</SelectItem>
                        <SelectItem value="HEAD">Head</SelectItem>
                        <SelectItem value="STAFF">Staff</SelectItem>
                        <SelectItem value="FACULTY">Faculty</SelectItem>
                        <SelectItem value="SYSTEM_ADMINISTRATOR">
                          System Administrator
                        </SelectItem>
                        <SelectItem value="SYSTEM_ENCODER">
                          System Encoder
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="degreeLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Degree Level</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select degree level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="DOCTORATE_DEGREE">
                          Doctorate Degree
                        </SelectItem>
                        <SelectItem value="MASTERS_DEGREE">
                          Master's Degree
                        </SelectItem>
                        <SelectItem value="UNDERGRADUATE_DIPLOMA">
                          Undergraduate Diploma
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="citation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Citation</FormLabel>
                  <FormControl>
                    <Input placeholder="Turing, A." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="reportsTo"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormLabel>Reports To (Optional)</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          className="inline-flex items-center justify-center"
                          onClick={(e) => e.preventDefault()}
                        >
                          <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help hover:text-foreground transition-colors" />
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80" side="right">
                        <div className="space-y-2">
                          <p className="font-medium">How to add more options:</p>
                          <p className="text-sm text-muted-foreground">
                            This field shows faculty members with "Program Director" designation. To add more options:
                          </p>
                          <ol className="text-sm text-muted-foreground list-decimal list-inside space-y-1">
                            <li>First, create a new faculty member with "Program Director" as their designation</li>
                            <li>Once saved, they will automatically appear in this dropdown</li>
                            <li>The list updates in real-time after adding new program directors</li>
                          </ol>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isLoadingProgramDirectors}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue 
                          placeholder={
                            isLoadingProgramDirectors 
                              ? "Loading program directors..." 
                              : directorsError
                              ? "Error loading program directors"
                              : programDirectors && programDirectors.length === 0
                              ? "No program directors available"
                              : "Select program director (optional)"
                          } 
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-[200px] overflow-y-auto">
                      <SelectItem value="none">None</SelectItem>
                      {programDirectors && programDirectors.length > 0 ? (
                        programDirectors.map((director: any) => (
                          <SelectItem key={director.id} value={director.name}>
                            {director.name} - {director.institutePrimary?.name || 'No Institute'}
                          </SelectItem>
                        ))
                      ) : (
                        !isLoadingProgramDirectors && !directorsError && (
                          <SelectItem value="no-directors" disabled>
                            No program directors found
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

          </form>
          
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading}
              onClick={form.handleSubmit(onSubmit)}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Faculty
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
