"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import type { RoomData } from "../data/schema";
import { useInstitutes } from "@/app/dashboard/institutes/hooks/use-institutes";
import type { InstituteData } from "@/app/dashboard/institutes/data/schema";
import { useActiveLocations } from "@/app/dashboard/settings/locations/hooks/use-locations";
import type { Location } from "@/app/dashboard/settings/locations/data/schema";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
  FormDescription,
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
  roomNumber: z.string().min(1, "Room number is required").max(50),
  isLecture: z.boolean(),
  isLaboratory: z.boolean(),
  capacity: z.number().int().min(0).optional(),
  equipment: z.string().max(1000).optional(),
  location: z.string().max(200).optional(),
  institutePrimaryId: z.string().optional(),
  instituteSecondaryId: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

type FormValues = z.infer<typeof formSchema>;

interface AddRoomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (
    room: Omit<
      RoomData,
      | "id"
      | "createdAt"
      | "updatedAt"
      | "institutePrimary"
      | "instituteSecondary"
    >
  ) => void;
  isLoading?: boolean;
}

export function AddRoomDialog({
  open,
  onOpenChange,
  onAdd,
  isLoading = false,
}: AddRoomDialogProps) {
  const { data: institutes = [], isLoading: institutesLoading } = useInstitutes(true); // Only fetch active institutes
  const { data: locations = [], isLoading: locationsLoading } = useActiveLocations();

  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      roomNumber: "",
      isLecture: false,
      isLaboratory: false,
      capacity: undefined,
      equipment: "",
      location: "",
      institutePrimaryId: "none",
      instituteSecondaryId: "none",
      status: "ACTIVE",
    },
  });

  // Handle form submission
  function onSubmit(values: FormValues) {
    onAdd({
      ...values,
      capacity: values.capacity || undefined,
      institutePrimaryId:
        values.institutePrimaryId === "none"
          ? undefined
          : values.institutePrimaryId,
      instituteSecondaryId:
        values.instituteSecondaryId === "none"
          ? undefined
          : values.instituteSecondaryId,
    });
    // Don't reset form here - let the parent handle it on success
  }

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add New Room</DialogTitle>
          <DialogDescription>
            Enter the details for the new facility room.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="roomNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Room Number</FormLabel>
                  <FormControl>
                    <Input placeholder="101" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="isLecture"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Lecture Room</FormLabel>
                      <FormDescription>
                        This room can be used for lectures
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isLaboratory"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Laboratory</FormLabel>
                      <FormDescription>
                        This room is equipped as a laboratory
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="capacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Capacity</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="30"
                        value={field.value || ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value ? parseInt(value) : undefined);
                        }}
                      />
                    </FormControl>
                    <FormDescription>
                      Number of people the room can accommodate
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={
                            locationsLoading
                              ? "Loading locations..."
                              : locations && locations.length === 0
                              ? "No locations available"
                              : "Select location"
                          } />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {locationsLoading ? (
                          <SelectItem value="loading" disabled>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                            Loading locations...
                          </SelectItem>
                        ) : locations.length > 0 ? (
                          <>
                            {locations.map((location: Location) => (
                              <SelectItem key={location.id} value={location.name}>
                                {location.name}
                              </SelectItem>
                            ))}
                          </>
                        ) : (
                          <SelectItem value="no-locations" disabled>
                            No locations available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="equipment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Equipment</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Projector, whiteboard, lab equipment..."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    List of available equipment in the room
                  </FormDescription>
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
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={
                            institutesLoading 
                              ? "Loading institutes..." 
                              : institutes && institutes.length === 0
                              ? "No institutes available"
                              : "Select primary institute"
                          } />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {institutesLoading ? (
                          <SelectItem value="loading" disabled>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                            Loading institutes...
                          </SelectItem>
                        ) : institutes.length > 0 ? (
                          <>
                            <SelectItem value="none">None</SelectItem>
                            {institutes.map((institute: InstituteData) => (
                              <SelectItem key={institute.id} value={institute.id}>
                                {institute.name}
                              </SelectItem>
                            ))}
                          </>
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
                name="instituteSecondaryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Secondary Institute</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={
                            institutesLoading 
                              ? "Loading institutes..." 
                              : institutes && institutes.length === 0
                              ? "No institutes available"
                              : "Select secondary institute"
                          } />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {institutesLoading ? (
                          <SelectItem value="loading" disabled>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                            Loading institutes...
                          </SelectItem>
                        ) : institutes.length > 0 ? (
                          <>
                            <SelectItem value="none">None</SelectItem>
                            {institutes.map((institute: InstituteData) => (
                              <SelectItem key={institute.id} value={institute.id}>
                                {institute.name}
                              </SelectItem>
                            ))}
                          </>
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
            </div>

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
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
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Room
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
