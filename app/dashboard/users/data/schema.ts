// Import all types from the centralized location
export type {
  UserData,
  CreateUserRequest,
  UpdateUserRequest,
  UserResponse,
  UserListResponse
} from "@/lib/types";

export const USER_ROLES = [
  { value: "ADMIN", label: "Admin" },
  { value: "PROGRAM_ADMIN", label: "Program Administrator" },
  { value: "FACULTY", label: "Faculty" },
  { value: "STAFF", label: "Staff" },
  { value: "USER", label: "User" },
  { value: "FINANCE", label: "Finance" },
  { value: "DEAN", label: "Dean" },
] as const;

export const USER_STATUS = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "PENDING", label: "Pending" },
  { value: "SUSPENDED", label: "Suspended" },
] as const;