"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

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
import type { UserData } from "../data/schema";

// Define the form schema for username only
const formSchema = z.object({
  id: z.string(),
  username: z.string().min(3, "Username must be at least 3 characters").max(50),
});

type FormValues = z.infer<typeof formSchema>;

interface EditUsernameDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserData;
  onSave: (user: Partial<UserData>) => void;
  isLoading?: boolean;
}

export function EditUsernameDialog({
  open,
  onOpenChange,
  user,
  onSave,
  isLoading = false,
}: EditUsernameDialogProps) {
  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: "",
      username: "",
    },
  });

  // Update form values when dialog opens or user changes
  useEffect(() => {
    if (open && user) {
      form.reset({
        id: user.id,
        username: user.username || "",
      });
    }
  }, [form, user, open]);

  // Handle form submission
  async function onSubmit(values: FormValues) {
    onSave({
      id: values.id,
      username: values.username,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="mx-4 sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Username</DialogTitle>
          <DialogDescription>
            Update the username for this user account.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Display current username info */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Current Username</label>
              <div className="text-sm text-muted-foreground">{user?.username || "N/A"}</div>
            </div>

            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Username</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter new username" />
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
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Username
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}