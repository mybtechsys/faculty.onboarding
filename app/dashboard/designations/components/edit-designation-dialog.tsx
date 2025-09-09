"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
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
import { useUpdateDesignation } from "../hooks/use-designations";
import { updateDesignationSchema, type UpdateDesignationInput, type Designation } from "../data/schema";

interface EditDesignationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  designation: Designation;
}

export function EditDesignationDialog({ 
  open, 
  onOpenChange, 
  designation 
}: EditDesignationDialogProps) {
  const updateDesignation = useUpdateDesignation();

  const form = useForm<UpdateDesignationInput>({
    resolver: zodResolver(updateDesignationSchema),
    defaultValues: {
      label: designation.label,
      value: designation.value,
    },
  });

  // Reset form when designation changes
  useEffect(() => {
    if (open) {
      form.reset({
        label: designation.label,
        value: designation.value,
      });
    }
  }, [designation, open, form]);

  const onSubmit = async (data: UpdateDesignationInput) => {
    try {
      await updateDesignation.mutateAsync({
        id: designation.id,
        data,
      });
      onOpenChange(false);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Designation</DialogTitle>
          <DialogDescription>
            Update the designation details.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="label"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Label</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Assistant Professor, Department Head"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="value"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Value</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. ASSISTANT_PROFESSOR, DEPARTMENT_HEAD"
                      {...field}
                      onChange={(e) => {
                        // Auto-convert to uppercase and replace spaces with underscores
                        const value = e.target.value.toUpperCase().replace(/\s+/g, '_');
                        field.onChange(value);
                      }}
                    />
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
              <Button
                type="submit"
                disabled={updateDesignation.isPending}
              >
                {updateDesignation.isPending ? "Updating..." : "Update"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}