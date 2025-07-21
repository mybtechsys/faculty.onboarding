// TODO: This file is currently using MOCK DATA for profile API calls
// Re-enable actual API calls when backend /api/v1/users/profile endpoint is ready

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  code: string;
  position: string;
  institute: string;
  bio: string;
  avatarUrl: string;
  phoneNumber: string;
  linkedinUrl: string;
  twitterUrl: string;
  githubUrl: string;
  status: string;
  role: string;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  position?: string;
  institute?: string;
  bio?: string;
  phoneNumber?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  githubUrl?: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

// Fetch profile
async function fetchProfile(): Promise<UserProfile> {
  // TODO: Re-enable profile API call when backend is ready
  // const response = await fetch("/api/profile");
  // 
  // if (!response.ok) {
  //   const error = await response.json();
  //   throw new Error(error.error || "Failed to fetch profile");
  // }
  // 
  // const data = await response.json();
  // return data.data || data;

  // Mock data for development
  return Promise.resolve({
    id: "mock-user-id",
    username: "john.doe",
    email: "john.doe@example.com",
    firstName: "John",
    lastName: "Doe",
    code: "EMP001",
    position: "Senior Faculty",
    institute: "Computer Science Department",
    bio: "Experienced educator with a passion for technology",
    avatarUrl: "",
    phoneNumber: "+1234567890",
    linkedinUrl: "https://linkedin.com/in/johndoe",
    twitterUrl: "https://twitter.com/johndoe",
    githubUrl: "https://github.com/johndoe",
    status: "ACTIVE",
    role: "FACULTY"
  });
}

// Update profile
async function updateProfile(data: UpdateProfileRequest): Promise<UserProfile> {
  // TODO: Re-enable profile update API call when backend is ready
  // const response = await fetch("/api/profile", {
  //   method: "PUT",
  //   headers: {
  //     "Content-Type": "application/json",
  //   },
  //   body: JSON.stringify(data),
  // });
  // 
  // if (!response.ok) {
  //   const error = await response.json();
  //   throw new Error(error.error || "Failed to update profile");
  // }
  // 
  // const result = await response.json();
  // return result.data || result;

  // Mock update - merge with existing mock data
  const currentProfile = await fetchProfile();
  return Promise.resolve({
    ...currentProfile,
    ...data,
  });
}

// Change password
async function changePassword(data: ChangePasswordRequest): Promise<void> {
  // TODO: Re-enable password change API call when backend is ready
  // const response = await fetch("/api/users/change-password", {
  //   method: "PUT",
  //   headers: {
  //     "Content-Type": "application/json",
  //   },
  //   body: JSON.stringify(data),
  // });
  // 
  // if (!response.ok) {
  //   const error = await response.json();
  //   throw new Error(error.error || "Failed to change password");
  // }

  // Mock password change - simulate success
  return Promise.resolve();
}

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false, // Don't retry on 404
    // Silently fail if profile endpoint doesn't exist
    throwOnError: false,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (data) => {
      queryClient.setQueryData(["profile"], data);
      toast.success("Profile updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update profile");
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      toast.success("Password changed successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to change password");
    },
  });
}