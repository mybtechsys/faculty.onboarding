"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState, useEffect } from "react";
import { Loader2, HelpCircle } from "lucide-react";
import { useInstituteOptions } from "@/app/dashboard/schedule/hooks/use-dropdown-options";
import { useActiveDesignations } from "@/app/dashboard/designations/hooks/use-designations";
import { useCreateFaculty } from "@/app/dashboard/faculty/hooks";
import { toast } from "sonner";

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
    "UNDERGRADUATE_DIPLOMA",
    "BACHELORS_DEGREE",
    "HIGH_SCHOOL_DIPLOMA",
    "JURIS_DOCTOR",
  ]),
  withMastersDegree: z.enum(["YES", "NO"]),
});

type FormValues = z.infer<typeof formSchema>;

interface AddFacultyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function AddFacultyDialog({
  open,
  onOpenChange,
  onSuccess,
}: AddFacultyDialogProps) {
  const createFacultyMutation = useCreateFaculty();
  const { data: institutes = [] } = useInstituteOptions();
  const { data: designations = [] } = useActiveDesignations();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      institutePrimaryId: "",
      type: "FULL_TIME",
      designation: "",
      degreeLevel: "MASTERS_DEGREE",
      withMastersDegree: "YES",
    },
  });

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open) {
      form.reset();
    }
  }, [open, form]);

  const onSubmit = async (values: FormValues) => {
    try {
      await createFacultyMutation.mutateAsync(values);
      toast.success("Faculty member created successfully");
      form.reset();
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || "Failed to create faculty member";
      toast.error(errorMessage);
    }
  };

  const facultyTypes = [
    { value: "FULL_TIME", label: "Full Time" },
    { value: "PART_TIME", label: "Part Time" },
    { value: "GUEST_LECTURER", label: "Guest Lecturer" },
    { value: "PERMANENT", label: "Permanent" },
    { value: "CASUAL", label: "Casual" },
  ];

  const degreeLevels = [
    { value: "DOCTORATE_DEGREE", label: "Doctorate Degree" },
    { value: "MASTERS_DEGREE", label: "Master's Degree" },
    { value: "BACHELORS_DEGREE", label: "Bachelor's Degree" },
    { value: "UNDERGRADUATE_DIPLOMA", label: "Undergraduate Diploma" },
    { value: "HIGH_SCHOOL_DIPLOMA", label: "High School Diploma" },
    { value: "JURIS_DOCTOR", label: "Juris Doctor" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Faculty Member</DialogTitle>
          <DialogDescription>
            Add a new faculty member to the system. They will receive an email to set up their account.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="faculty@example.com"
                      type="email"
                      {...field}
                      disabled={createFacultyMutation.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="institutePrimaryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Institute</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={createFacultyMutation.isPending}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an institute" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {institutes.map((institute) => (
                        <SelectItem key={institute.id} value={institute.id}>
                          {institute.name}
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
              name="designation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Designation</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={createFacultyMutation.isPending}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a designation" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {designations.map((designation) => (
                        <SelectItem key={designation.id} value={designation.id}>
                          {designation.name}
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
                  <FormLabel>Employment Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={createFacultyMutation.isPending}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select employment type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {facultyTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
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
                  <FormLabel>Highest Degree Level</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={createFacultyMutation.isPending}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select degree level" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {degreeLevels.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          {level.label}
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
              name="withMastersDegree"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <div className="flex items-center gap-2">
                    <FormLabel>Has Master's Degree?</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-4 w-4 rounded-full"
                          type="button"
                        >
                          <HelpCircle className="h-3 w-3" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80">
                        <p className="text-sm">
                          Indicate whether the faculty member holds a Master's degree,
                          regardless of their highest degree level.
                        </p>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex flex-row gap-4"
                      disabled={createFacultyMutation.isPending}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="YES" id="yes" />
                        <label htmlFor="yes" className="cursor-pointer">
                          Yes
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="NO" id="no" />
                        <label htmlFor="no" className="cursor-pointer">
                          No
                        </label>
                      </div>
                    </RadioGroup>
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
                disabled={createFacultyMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createFacultyMutation.isPending}>
                {createFacultyMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Faculty"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}