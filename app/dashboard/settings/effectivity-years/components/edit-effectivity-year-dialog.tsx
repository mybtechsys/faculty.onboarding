"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useUpdateEffectivityYear } from "../hooks/use-effectivity-years";
import type { EffectivityYear } from "../types";

const formSchema = z.object({
  startYear: z.number().min(2000).max(2100),
  endYear: z.number().min(2000).max(2100),
  description: z.string().optional(),
  displayOrder: z.number().min(0).optional(),
}).refine((data) => data.endYear > data.startYear, {
  message: "End year must be greater than start year",
  path: ["endYear"],
});

type FormData = z.infer<typeof formSchema>;

interface EditEffectivityYearDialogProps {
  year: EffectivityYear | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditEffectivityYearDialog({
  year,
  open,
  onOpenChange,
}: EditEffectivityYearDialogProps) {
  const { mutate: updateYear, isPending } = useUpdateEffectivityYear();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      startYear: new Date().getFullYear(),
      endYear: new Date().getFullYear() + 1,
      description: "",
      displayOrder: 0,
    },
  });

  useEffect(() => {
    if (year) {
      form.reset({
        startYear: year.startYear,
        endYear: year.endYear,
        description: year.description || "",
        displayOrder: year.displayOrder || 0,
      });
    }
  }, [year, form]);

  const onSubmit = (data: FormData) => {
    if (!year) return;
    
    updateYear(
      { id: year.id, data },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      }
    );
  };

  if (!year) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Academic Year</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startYear"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Year</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endYear"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Year</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter description..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="displayOrder"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Display Order</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Updating..." : "Update Year"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}