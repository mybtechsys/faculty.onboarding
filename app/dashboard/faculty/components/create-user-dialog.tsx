"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, User, Key, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api";

const createUserSchema = z.object({
  username: z.string()
    .min(3, "Username must be at least 3 characters")
    .max(50, "Username must be less than 50 characters")
    .regex(/^[a-zA-Z0-9._-]+$/, "Username can only contain letters, numbers, dots, underscores and hyphens"),
  password: z.string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password must be less than 100 characters"),
});

type CreateUserFormData = z.infer<typeof createUserSchema>;

interface CreateUserDialogProps {
  facultyId: string;
  facultyName: string;
  facultyEmail: string;
  facultyDesignation?: string;
  facultyInstituteId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function CreateUserDialog({
  facultyId,
  facultyName,
  facultyEmail,
  facultyDesignation,
  facultyInstituteId,
  open,
  onOpenChange,
  onSuccess,
}: CreateUserDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  // Generate suggested username from faculty name
  const generateUsername = () => {
    const cleanName = facultyName
      .toLowerCase()
      .replace(/^(dr\.|engr\.|prof\.|mr\.|ms\.|mrs\.)\s*/i, "")
      .replace(/\s+/g, ".")
      .replace(/[^a-z0-9.]/g, "");
    setValue("username", cleanName);
  };

  // Generate random password
  const generatePassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$";
    let password = "";
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setValue("password", password);
    setShowPassword(true);
  };

  const onSubmit = async (data: CreateUserFormData) => {
    setError(null);
    setIsLoading(true);

    try {
      // Determine role based on designation
      let role = "FACULTY"; // Default role
      if (facultyDesignation === "PROGRAM_ADMINISTRATOR") {
        role = "PROGRAM_ADMIN";
      } else if (facultyDesignation === "STAFF") {
        role = "STAFF";
      } else if (facultyDesignation === "DEAN") {
        role = "DEAN";
      }

      await apiClient.post(`/faculty/${facultyId}/create-user`, {
        ...data,
        role,
        facultyId,
        instituteId: facultyInstituteId
      });
      
      toast.success(
        <div>
          <p>User account created successfully!</p>
          <p className="text-sm mt-1">Username: <strong>{data.username}</strong></p>
          <p className="text-sm">Password: <strong>{data.password}</strong></p>
          <p className="text-xs mt-2 text-muted-foreground">Please save these credentials</p>
        </div>,
        { duration: 10000 }
      );
      
      reset();
      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || "Failed to create user account";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      reset();
      setError(null);
      setShowPassword(false);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Create User Account
          </DialogTitle>
          <DialogDescription>
            Create a login account for <strong>{facultyName}</strong>
            {facultyEmail && (
              <span className="block text-xs mt-1">Email: {facultyEmail}</span>
            )}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <div className="flex gap-2">
              <Input
                id="username"
                type="text"
                placeholder="e.g., john.smith"
                disabled={isLoading}
                {...register("username")}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={generateUsername}
                disabled={isLoading}
              >
                Suggest
              </Button>
            </div>
            {errors.username && (
              <p className="text-sm text-destructive">{errors.username.message}</p>
            )}
            <p className="text-xs text-muted-foreground">
              This will be used to login to the faculty portal
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  disabled={isLoading}
                  {...register("password")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={generatePassword}
                disabled={isLoading}
              >
                <Key className="h-4 w-4 mr-1" />
                Generate
              </Button>
            </div>
            {errors.password && (
              <p className="text-sm text-destructive">{errors.password.message}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Must be at least 6 characters long
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <User className="mr-2 h-4 w-4" />
                  Create Account
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}