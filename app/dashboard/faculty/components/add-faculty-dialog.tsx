"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState, useEffect } from "react";
import { Loader2, HelpCircle } from "lucide-react";
import type { CreateFacultyRequest } from "../data/schema";
import { useInstituteOptions } from "@/app/dashboard/schedule/hooks/use-dropdown-options";
import { useProgramAdministratorsByInstitute } from "../hooks";
import { useActiveDesignations } from "@/app/dashboard/designations/hooks/use-designations";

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
  employeeNumber: z.string().optional().nullable(),
  institutePrimaryId: z.string().min(1, "Institute is required"),
  type: z.enum([
    "FULL_TIME",
    "PART_TIME",
    "GUEST_LECTURER",
    "PERMANENT",
    "CASUAL",
  ]),
  designation: z.string().min(1, "Designation is required"),
  degreeLevel: z.enum([
    "DOCTORATE_DEGREE",
    "MASTERS_DEGREE",
    "BACHELORS_DEGREE",
    "UNDERGRADUATE_DIPLOMA",
    "JURIS_DOCTOR",
  ]),
  name: z.string().min(3, "Name must be at least 3 characters"),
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
  
  // Fetch designations data
  const { data: designations = [], isLoading: isLoadingDesignations } =
    useActiveDesignations();

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      employeeNumber: "",
      institutePrimaryId: "",
      type: "FULL_TIME",
      designation: "",
      degreeLevel: "DOCTORATE_DEGREE",
      name: "",
      status: "ACTIVE",
      reportsTo: undefined,
    },
  });

  // Watch the selected institute
  const selectedInstituteId = form.watch("institutePrimaryId");

  // Fetch program administrators for "Reports To" field based on selected institute
  const {
    data: programAdministrators = [],
    isLoading: isLoadingProgramAdministrators,
    error: administratorsError
  } = useProgramAdministratorsByInstitute(selectedInstituteId);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open]); // Remove form from dependencies to prevent infinite loop

  // Clear reportsTo when institute changes
  useEffect(() => {
    if (selectedInstituteId) {
      form.setValue('reportsTo', undefined);
    }
  }, [selectedInstituteId, form]);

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
                    <Input placeholder="Engr. Wally I. Sabangan" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="employeeNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Employee Number</FormLabel>
                  <FormControl>
                    <Input placeholder="23-100019" {...field} />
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
                      placeholder="wsabangan@btech.edu.ph"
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
                    <FormLabel>Institute</FormLabel>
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
                          <SelectItem key="loading-institutes" value="loading" disabled>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                            Loading institutes...
                          </SelectItem>
                        ) : institutes.length > 0 ? (
                          institutes.map((institute, index) => (
                            <SelectItem key={institute.value || `institute-${index}`} value={institute.value}>
                              {institute.label}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem key="no-institutes" value="no-institutes" disabled>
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
                        <SelectItem key="FULL_TIME" value="FULL_TIME">Full-time</SelectItem>
                        <SelectItem key="PART_TIME" value="PART_TIME">Part-time</SelectItem>
                        <SelectItem key="GUEST_LECTURER" value="GUEST_LECTURER">
                          Guest Lecturer
                        </SelectItem>
                        <SelectItem key="PERMANENT" value="PERMANENT">Permanent</SelectItem>
                        <SelectItem key="CASUAL" value="CASUAL">Casual</SelectItem>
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
                        {isLoadingDesignations ? (
                          <SelectItem key="loading-designations" value="loading" disabled>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                            Loading designations...
                          </SelectItem>
                        ) : designations && designations.length > 0 ? (
                          designations.map((designation: any, index: number) => {
                            // Skip items without label or value
                            if (!designation?.label || !designation?.value) return null;
                            return (
                              <SelectItem 
                                key={designation?.id ? `${designation.id}-${index}` : `designation-${index}`} 
                                value={designation.value}
                              >
                                {designation.label}
                              </SelectItem>
                            );
                          }).filter(Boolean)
                        ) : (
                          <SelectItem key="no-designations" value="no-designations" disabled>
                            No designations available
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
                        <SelectItem key="DOCTORATE_DEGREE" value="DOCTORATE_DEGREE">
                          Doctorate Degree
                        </SelectItem>
                        <SelectItem key="MASTERS_DEGREE" value="MASTERS_DEGREE">
                          Master's Degree
                        </SelectItem>
                        <SelectItem key="BACHELORS_DEGREE" value="BACHELORS_DEGREE">
                          Bachelor's Degree
                        </SelectItem>
                        <SelectItem key="UNDERGRADUATE_DIPLOMA" value="UNDERGRADUATE_DIPLOMA">
                          Undergraduate Diploma
                        </SelectItem>
                        <SelectItem key="JURIS_DOCTOR" value="JURIS_DOCTOR">
                          Juris Doctor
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
              name="reportsTo"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <FormLabel>Reports To (Optional)</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-4 w-4 p-0 hover:bg-transparent"
                        >
                          <HelpCircle className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
                          <span className="sr-only">Help for Reports To field</span>
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80" side="right" align="start">
                        <div className="space-y-2">
                          <h4 className="font-medium">How to add Program Administrators:</h4>
                          <p className="text-sm text-muted-foreground">
                            This field shows faculty members with "Program Administrator" designation from the selected institute. To add more options:
                          </p>
                          <ol className="text-sm text-muted-foreground list-decimal list-inside space-y-1">
                            <li>First select an institute above</li>
                            <li>Go to the Faculty page and click "Add Faculty"</li>
                            <li>Set the institute and designation as "Program Administrator"</li>
                            <li>Save the new faculty member</li>
                            <li>They will appear in this dropdown for their institute</li>
                          </ol>
                          <p className="text-xs text-muted-foreground mt-2">
                            Note: Only program administrators from the selected institute are shown.
                          </p>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isLoadingProgramAdministrators || !selectedInstituteId}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue 
                          placeholder={
                            !selectedInstituteId
                              ? "Select an institute first"
                              : isLoadingProgramAdministrators
                              ? "Loading program administrators..."
                              : administratorsError
                              ? "Error loading program administrators"
                              : programAdministrators && programAdministrators.length === 0
                              ? "No program administrators in this institute"
                              : "Select program administrator (optional)"
                          } 
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-[200px] overflow-y-auto">
                      <SelectItem key="none" value="none">None</SelectItem>
                      {programAdministrators && programAdministrators.length > 0 ? (
                        programAdministrators.map((admin: any, index: number) => (
                          <SelectItem key={admin.id || `admin-${index}`} value={admin.name}>
                            {admin.name}
                          </SelectItem>
                        ))
                      ) : (
                        !isLoadingProgramAdministrators && !administratorsError && selectedInstituteId && (
                          <SelectItem key="no-administrators" value="no-administrators" disabled>
                            No program administrators found in this institute
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                  {administratorsError && (
                    <p className="text-sm text-red-500 mt-1">
                      Error loading program administrators. Please try again.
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
                      <SelectItem key="ACTIVE" value="ACTIVE">Active</SelectItem>
                      <SelectItem key="INACTIVE" value="INACTIVE">Inactive</SelectItem>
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
