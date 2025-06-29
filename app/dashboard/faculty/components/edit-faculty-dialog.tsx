"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import type { FacultyData } from "../data/schema";
import {
  offices,
  supervisors,
  designation,
  degreeLevel
} from "@/app/dashboard/faculty/constants";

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
  facultyId: z.string().min(1, "Faculty ID is required"),
  email: z.string().email("Invalid email address"),
  officePrimary: z.string().min(1, "Primary office is required"),
  type: z.enum(["FULL_TIME", "PART_TIME", "GUEST_LECTURER","PERMANENT","CASUAL"]),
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
  degreeLevel: z.enum(["DOCTORATE_DEGREE","MASTERS_DEGREE","UNDERGRADUATE_DIPLOMA"]),
  enroll: z.enum(["Yes", "No"]),
  name: z.string().min(3, "Name must be at least 3 characters"),
  citation: z.string().min(1, "Citation is required"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  reportsTo: z.string().min(1, "Reports to is required"),
});

type FormValues = z.infer<typeof formSchema>;

// Type conversion functions
const frontendTypeToBackend = (frontendType: string): string => {
  const typeMap: Record<string, string> = {
    "Full-time": "FULL_TIME",
    "Part-time": "PART_TIME",
    "Guest-Lecturer": "GUEST_LECTURER",
    "Permanent": "PERMANENT",
    "Casual": "CASUAL"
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
  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: faculty.id,
      facultyId: faculty.facultyId,
      email: faculty.email,
      officePrimary: faculty.officePrimary,
      type: faculty.type,
      designation: faculty.designation,
      degreeLevel: faculty.degreeLevel,
      enroll: faculty.enroll,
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
      facultyId: faculty.facultyId,
      email: faculty.email,
      officePrimary: faculty.officePrimary,
      type: faculty.type,
      designation: faculty.designation,
      degreeLevel: faculty.degreeLevel,
      enroll: faculty.enroll,
      name: faculty.name,
      citation: faculty.citation,
      status: faculty.status,
      reportsTo: faculty.reportsTo,
    });
  }, [form, faculty]);

  // Handle form submission
  function onSubmit(values: FormValues) {
    // Convert form values to FacultyData format
    const facultyData: FacultyData = {
      ...values,
      institutePrimary: faculty.institutePrimary, // Preserve the original institute data
      createdAt: faculty.createdAt,
      updatedAt: faculty.updatedAt,
    };
    onSave(facultyData);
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="facultyId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Faculty ID</FormLabel>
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="officePrimary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Office</FormLabel>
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
                        {offices.map((office) => (
                          <SelectItem key={office} value={office}>
                            {office}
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
                        <SelectItem value="GUEST_LECTURER">Guest Lecturer</SelectItem>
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
                          <SelectValue placeholder="Select designation level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {designation.map((level) => (
                          <SelectItem key={level} value={level}>
                            {level}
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
                        {degreeLevel.map((level) => (
                          <SelectItem key={level} value={level}>
                            {level}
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
                name="enroll"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Enrollment Status</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-row space-x-4"
                      >
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="Yes" />
                          </FormControl>
                          <FormLabel className="font-normal">Yes</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="No" />
                          </FormControl>
                          <FormLabel className="font-normal">No</FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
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
                  <FormLabel>Reports To</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select supervisor" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {supervisors.map((supervisor) => (
                        <SelectItem key={supervisor} value={supervisor}>
                          {supervisor}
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
