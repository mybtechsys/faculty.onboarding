"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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
import { useCreateDesignation } from "../hooks/use-designations";
import { createDesignationSchema, type CreateDesignationInput } from "../data/schema";

interface AddDesignationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddDesignationDialog({ open, onOpenChange }: AddDesignationDialogProps) {
  const createDesignation = useCreateDesignation();

  const form = useForm<CreateDesignationInput>({
    resolver: zodResolver(createDesignationSchema),
    defaultValues: {
      label: "",
      value: "",
    },
  });

  const onSubmit = async (data: CreateDesignationInput) => {
    try {
      await createDesignation.mutateAsync(data);
      form.reset();
      onOpenChange(false);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Designation</DialogTitle>
          <DialogDescription>
            Create a new designation for faculty members.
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
                disabled={createDesignation.isPending}
              >
                {createDesignation.isPending ? "Creating..." : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}