"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useMemo } from "react";
import { Loader2 } from "lucide-react";
import type { FacultyData } from "../data/schema";
import { useProgramAdministratorsByInstitute } from "../hooks";
import { useInstituteOptions } from "@/app/dashboard/schedule/hooks/use-dropdown-options";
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

// Define the form schema
const formSchema = z.object({
  id: z.string(),
  email: z.string().email("Invalid email address"),
  employeeNumber: z.string().optional().nullable(),
  institutePrimaryId: z.string().optional(), // Now optional to allow None
  instituteTaggedId: z.string().optional(),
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
}).refine((data) => {
  // Validate that secondary institute is different from primary
  if (data.instituteTaggedId && data.instituteTaggedId !== "" && data.instituteTaggedId !== "__NONE__") {
    if (data.institutePrimaryId && data.institutePrimaryId !== "__NONE__") {
      return data.institutePrimaryId !== data.instituteTaggedId;
    }
  }
  return true;
}, {
  message: "Secondary institute must be different from primary institute",
  path: ["instituteTaggedId"],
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
  // Fetch institutes data (active only)
  const { data: institutes = [], isLoading: isLoadingInstitutes } =
    useInstituteOptions();

  // Fetch designations data
  const { data: designations = [], isLoading: isLoadingDesignations } =
    useActiveDesignations();

  // Ensure current designation is in the list (even if inactive)
  const availableDesignations = useMemo(() => {
    if (!faculty.designation) return designations;

    // Check if current designation exists in the list
    const currentExists = designations.some(
      (d: any) => d.value === faculty.designation
    );

    // If it doesn't exist, add it
    if (!currentExists && faculty.designation) {
      return [
        {
          id: 'current',
          label: faculty.designation.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (l: string) => l.toUpperCase()),
          value: faculty.designation,
          status: 'ACTIVE' as const,
          isSystem: false,
          createdAt: '',
          updatedAt: ''
        },
        ...designations
      ];
    }

    return designations;
  }, [designations, faculty.designation]);

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: faculty.id,
      email: faculty.email,
      institutePrimaryId: faculty.institutePrimary?.id || "__NONE__",
      instituteTaggedId: faculty.instituteTagged?.id || "__NONE__",
      type: faculty.type,
      designation: faculty.designation,
      degreeLevel: faculty.degreeLevel,
      name: faculty.name,
      status: faculty.status,
      reportsTo: faculty.reportsTo,
    },
  });

  // Watch the selected institutes
  const selectedPrimaryInstituteId = form.watch("institutePrimaryId");
  const selectedSecondaryInstituteId = form.watch("instituteTaggedId");

  // Fetch program administrators for "Reports To" field based on selected institutes
  // Only fetch if institute is selected (not "__NONE__")
  const { data: primaryAdministrators = [], isLoading: isLoadingPrimaryAdministrators } =
    useProgramAdministratorsByInstitute(
      selectedPrimaryInstituteId === "__NONE__" ? undefined : selectedPrimaryInstituteId
    );

  const { data: secondaryAdministrators = [], isLoading: isLoadingSecondaryAdministrators } =
    useProgramAdministratorsByInstitute(
      selectedSecondaryInstituteId === "__NONE__" ? undefined : selectedSecondaryInstituteId
    );

  // Merge and deduplicate program administrators from both institutes
  const programAdministrators = useMemo(() => {
    const combined = [...primaryAdministrators, ...secondaryAdministrators];
    // Deduplicate by ID
    const unique = Array.from(new Map(combined.map(admin => [admin.id, admin])).values());
    return unique;
  }, [primaryAdministrators, secondaryAdministrators]);

  const isLoadingProgramAdministrators = isLoadingPrimaryAdministrators || isLoadingSecondaryAdministrators;

  // Update form values when faculty changes or dialog opens
  useEffect(() => {
    if (open && faculty) {
      form.reset({
        id: faculty.id,
        email: faculty.email,
        employeeNumber: faculty.employeeNumber || "",
        institutePrimaryId: faculty.institutePrimary?.id || "__NONE__",
        instituteTaggedId: faculty.instituteTagged?.id || "__NONE__",
        type: faculty.type || "FULL_TIME",
        designation: faculty.designation,
        degreeLevel: faculty.degreeLevel,
        name: faculty.name,
        status: faculty.status,
        reportsTo: faculty.reportsTo || "none",
      });
    }
  }, [faculty, form, open]); // Reset when dialog opens

  // Clear reportsTo when either institute changes (but not on initial load)
  useEffect(() => {
    const primaryChanged = selectedPrimaryInstituteId && selectedPrimaryInstituteId !== faculty.institutePrimary?.id;
    const secondaryChanged = selectedSecondaryInstituteId && selectedSecondaryInstituteId !== faculty.instituteTagged?.id;

    if (primaryChanged || secondaryChanged) {
      form.setValue('reportsTo', 'none');
    }
  }, [selectedPrimaryInstituteId, selectedSecondaryInstituteId, form, faculty.institutePrimary?.id, faculty.instituteTagged?.id]);

  // Handle form submission
  function onSubmit(values: FormValues) {
    // Convert form values to FacultyData format
    const { institutePrimaryId, instituteTaggedId, ...restValues } = values;

    // Convert "none" to undefined for reportsTo field
    // Convert empty string or "__NONE__" to null for primary and secondary institutes
    // Use null instead of undefined so the fields are included in the payload
    const reportsTo =
      restValues.reportsTo === "none" ? undefined : restValues.reportsTo;
    const primaryId =
      institutePrimaryId === "" || institutePrimaryId === "__NONE__" ? null : institutePrimaryId;
    const taggedId =
      instituteTaggedId === "" || instituteTaggedId === "__NONE__" ? null : instituteTaggedId;

    // Send the update request with institutePrimaryId and instituteTaggedId
    // DO NOT send nested objects to avoid validation issues
    const updateData = {
      ...restValues,
      reportsTo,
      institutePrimaryId: primaryId,
      instituteTaggedId: taggedId,
      // Remove nested objects - backend doesn't need them for update
      institutePrimary: undefined,
      instituteTagged: undefined,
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
              name="employeeNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Employee Number (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 24-20052" {...field} />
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
                    <FormLabel>Primary Institute (Optional)</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                      }}
                      value={field.value || "__NONE__"}
                      key={`primary-${field.value || 'none'}`}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select primary institute" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem key="none" value="__NONE__">None</SelectItem>
                        {isLoadingInstitutes ? (
                          <SelectItem
                            key="loading-institutes"
                            value="loading"
                            disabled
                          >
                            <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                            Loading institutes...
                          </SelectItem>
                        ) : institutes.length > 0 ? (
                          institutes.map((institute: any, index: number) => (
                            <SelectItem
                              key={institute.value || `institute-${index}`}
                              value={institute.value}
                            >
                              {institute.label}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem
                            key="no-institutes"
                            value="no-institutes"
                            disabled
                          >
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
                name="instituteTaggedId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Secondary Institute (Optional)</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                      }}
                      value={field.value || "__NONE__"}
                      key={`secondary-${field.value || 'none'}`}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select secondary institute" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem key="none" value="__NONE__">None</SelectItem>
                        {isLoadingInstitutes ? (
                          <SelectItem
                            key="loading-institutes-secondary"
                            value="loading"
                            disabled
                          >
                            <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                            Loading institutes...
                          </SelectItem>
                        ) : institutes.length > 0 ? (
                          institutes
                            .filter((institute: any) =>
                              selectedPrimaryInstituteId === "__NONE__" ||
                              institute.value !== selectedPrimaryInstituteId
                            )
                            .map((institute: any, index: number) => (
                              <SelectItem
                                key={institute.value || `institute-secondary-${index}`}
                                value={institute.value}
                              >
                                {institute.label}
                              </SelectItem>
                            ))
                        ) : (
                          <SelectItem
                            key="no-institutes-secondary"
                            value="no-institutes"
                            disabled
                          >
                            No institutes available
                          </SelectItem>
                        )}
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
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || ""}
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
                      value={field.value || ""}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select designation level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {isLoadingDesignations ? (
                          <SelectItem
                            key="loading-designations"
                            value="loading"
                            disabled
                          >
                            <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                            Loading designations...
                          </SelectItem>
                        ) : availableDesignations && availableDesignations.length > 0 ? (
                          availableDesignations
                            .map((designation: any, index: number) => {
                              // Skip items without label or value
                              if (!designation?.label || !designation?.value) return null;
                              return (
                                <SelectItem
                                  key={
                                    designation?.id
                                      ? `${designation.id}-${index}`
                                      : `designation-${index}`
                                  }
                                  value={designation.value}
                                >
                                  {designation.label}
                                </SelectItem>
                              );
                            })
                            .filter(Boolean)
                        ) : (
                          <SelectItem
                            key="no-designations"
                            value="no-designations"
                            disabled
                          >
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
                      value={field.value || ""}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select degree level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem
                          key="DOCTORATE_DEGREE"
                          value="DOCTORATE_DEGREE"
                        >
                          Doctorate Degree
                        </SelectItem>
                        <SelectItem key="MASTERS_DEGREE" value="MASTERS_DEGREE">
                          Master's Degree
                        </SelectItem>
                        <SelectItem key="BACHELORS_DEGREE" value="BACHELORS_DEGREE">
                          Bachelor's Degree
                        </SelectItem>
                        <SelectItem
                          key="UNDERGRADUATE_DIPLOMA"
                          value="UNDERGRADUATE_DIPLOMA"
                        >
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
                  <FormLabel>Reports To (Optional)</FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={
                        isLoadingProgramAdministrators ||
                        (
                          (selectedPrimaryInstituteId === "__NONE__" || !selectedPrimaryInstituteId) &&
                          (selectedSecondaryInstituteId === "__NONE__" || !selectedSecondaryInstituteId)
                        )
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={
                          (selectedPrimaryInstituteId === "__NONE__" || !selectedPrimaryInstituteId) &&
                          (selectedSecondaryInstituteId === "__NONE__" || !selectedSecondaryInstituteId)
                            ? "Select an institute first"
                            : isLoadingProgramAdministrators
                            ? "Loading program administrators..."
                            : programAdministrators && programAdministrators.length === 0
                            ? "No program administrators in selected institutes"
                            : "Select program administrator (optional)"
                        } />
                      </SelectTrigger>
                      <SelectContent className="max-h-[200px] overflow-y-auto">
                        <SelectItem key="none" value="none">
                          None
                        </SelectItem>
                        {programAdministrators && programAdministrators.length > 0 ? (
                          programAdministrators.map(
                            (admin: any, index: number) => (
                              <SelectItem
                                key={admin.id || `admin-${index}`}
                                value={admin.name}
                              >
                                {admin.name}
                              </SelectItem>
                            )
                          )
                        ) : (
                          !isLoadingProgramAdministrators &&
                          (selectedPrimaryInstituteId || selectedSecondaryInstituteId) && (
                            <SelectItem
                              key="no-administrators"
                              value="no-administrators"
                              disabled
                            >
                              No program administrators found in selected institutes
                            </SelectItem>
                          )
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
                        <SelectItem key="ACTIVE" value="ACTIVE">
                          Active
                        </SelectItem>
                        <SelectItem key="INACTIVE" value="INACTIVE">
                          Inactive
                        </SelectItem>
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
