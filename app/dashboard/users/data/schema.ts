export interface UserData {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  code?: string;
  position?: string;
  institute?: string;
  status: "active" | "inactive" | "pending" | "suspended";
  role: "admin" | "faculty" | "staff" | "user";
  createdAt?: string;
  updatedAt?: string;
}

export type CreateUserRequest = Omit<UserData, "id" | "createdAt" | "updatedAt"> & {
  password: string;
};

export type UpdateUserRequest = Partial<Omit<UserData, "id" | "createdAt" | "updatedAt">>;

export interface UserResponse {
  data: UserData;
  message?: string;
  success?: boolean;
}

export interface UserListResponse {
  data: UserData[] | { content: UserData[] };
  message?: string;
  success?: boolean;
}

export const USER_ROLES = [
  { value: "admin", label: "Admin" },
  { value: "faculty", label: "Faculty" },
  { value: "staff", label: "Staff" },
  { value: "user", label: "User" },
] as const;

export const USER_STATUS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "pending", label: "Pending" },
  { value: "suspended", label: "Suspended" },
] as const;