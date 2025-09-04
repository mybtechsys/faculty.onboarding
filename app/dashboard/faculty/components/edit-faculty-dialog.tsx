"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import type { FacultyData } from "../data/schema";
import { useProgramDirectors } from "../hooks";
import { useInstitutes } from "@/app/dashboard/institutes/hooks/use-institutes";
import type { InstituteData } from "@/app/dashboard/institutes/data/schema";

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

// Define the form schema
const formSchema = z.object({
  id: z.string(),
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

// Type conversion functions
const frontendTypeToBackend = (frontendType: string): string => {
  const typeMap: Record<string, string> = {
    "Full-time": "FULL_TIME",
    "Part-time": "PART_TIME",
    "Guest-Lecturer": "GUEST_LECTURER",
    Permanent: "PERMANENT",
    Casual: "CASUAL",
  };
  return typeMap[frontendType] || frontendType;
};

const backendTypeToFrontend = (backendType: string): string => {
  const typeMap: Record<string, string> = {
    FULL_TIME: "Full-time",
    PART_TIME: "Part-time",
    GUEST_LECTURER: "Guest-Lecturer",
    PERMANENT: "Permanent",
    CASUAL: "Casual",
  };
  return typeMap[backendType] || backendType;
};

const frontendStatusToBackend = (frontendStatus: string): string => {
  return frontendStatus === "active" ? "ACTIVE" : "INACTIVE";
};

const backendStatusToFrontend = (backendStatus: string): string => {
  return backendStatus === "ACTIVE" ? "active" : "inactive";
};

interface EditFacultyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  faculty: FacultyData;
  onSave: (faculty: FacultyData) => void;
  isLoading?: boolean;
}

export function EditFacultyDialog({
  open,
  onOpenChange,
  faculty,
  onSave,
  isLoading = false,
}: EditFacultyDialogProps) {
  // Fetch institutes data
  const { data: institutes = [], isLoading: isLoadingInstitutes } =
    useInstitutes();

  // Fetch program directors for "Reports To" field
  const { data: programDirectors = [], isLoading: isLoadingProgramDirectors } =
    useProgramDirectors();

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: faculty.id,
      email: faculty.email,
      institutePrimaryId: faculty.institutePrimary?.id || "",
      type: faculty.type,
      designation: faculty.designation,
      degreeLevel: faculty.degreeLevel,
      name: faculty.name,
      citation: faculty.citation,
      status: faculty.status,
      reportsTo: faculty.reportsTo,
    },
  });

  // Update form values when faculty changes
  useEffect(() => {
    form.reset({
      id: faculty.id,
      email: faculty.email,
      institutePrimaryId: faculty.institutePrimary?.id || "",
      type: faculty.type,
      designation: faculty.designation,
      degreeLevel: faculty.degreeLevel,
      name: faculty.name,
      citation: faculty.citation,
      status: faculty.status,
      reportsTo: faculty.reportsTo || "none",
    });
  }, [faculty, form]); // Added form dependency

  // Handle form submission
  function onSubmit(values: FormValues) {
    // Convert form values to FacultyData format
    const { institutePrimaryId, ...restValues } = values;

    // Convert "none" to undefined for reportsTo field
    const reportsTo =
      restValues.reportsTo === "none" ? undefined : restValues.reportsTo;

    // Send the update request with institutePrimaryId
    const updateData = {
      ...restValues,
      reportsTo,
      institutePrimaryId: institutePrimaryId,
      institutePrimary: faculty.institutePrimary, // Keep for backward compatibility
      createdAt: faculty.createdAt,
      updatedAt: faculty.updatedAt,
    };

    onSave(updateData as any);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Edit Faculty Member</DialogTitle>
          <DialogDescription>
            Update the details for this faculty member.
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
                    <Input {...field} />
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
                    <Input {...field} />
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
                      value={field.value || ""}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select primary institute" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {isLoadingInstitutes ? (
                          <SelectItem value="loading" disabled>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                            Loading institutes...
                          </SelectItem>
                        ) : institutes.length > 0 ? (
                          (institutes as InstituteData[]).map((institute) => (
                            <SelectItem key={institute.id} value={institute.id}>
                              {institute.shortName} - {institute.name}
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
                    <FormControl>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || ""}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select faculty type" />
                        </SelectTrigger>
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
                    </FormControl>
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
                      value={field.value || ""}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select designation level" />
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
                      value={field.value || ""}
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
                    <Input {...field} />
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
                  <FormLabel>Reports To (Optional)</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select reporting manager (optional)" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[200px] overflow-y-auto">
                        <SelectItem value="none">None</SelectItem>
                        {isLoadingProgramDirectors ? (
                          <SelectItem value="loading" disabled>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                            Loading program directors...
                          </SelectItem>
                        ) : programDirectors.length > 0 ? (
                          programDirectors.map((director: any) => (
                            <SelectItem key={director.id} value={director.name}>
                              {director.name} -{" "}
                              {director.institutePrimary?.name ||
                                "No Institute"}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-directors" disabled>
                            No program directors available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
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
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="INACTIVE">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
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
