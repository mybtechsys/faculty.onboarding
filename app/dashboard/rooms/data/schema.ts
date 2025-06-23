// Room data types and interfaces matching backend DTOs
export interface RoomData {
  id: string;
  name: string;
  lecture: boolean;
  lab: boolean;
  location: string;
  primaryOffice: string;
  secondaryOffice: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateRoomRequest = Omit<RoomData, "id" | "createdAt" | "updatedAt">;

export type UpdateRoomRequest = Omit<RoomData, "createdAt" | "updatedAt">;

export interface RoomResponse {
  success: boolean;
  message?: string;
  data?: RoomData;
}

export interface RoomListResponse {
  success: boolean;
  message?: string;
  data?: RoomData[];
}

// Constants
export const STATUS_OPTIONS = ["active", "inactive"] as const;
export const ROOM_TYPE_OPTIONS = ["lecture", "lab", "both"] as const;