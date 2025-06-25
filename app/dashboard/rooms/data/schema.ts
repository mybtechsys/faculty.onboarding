import { InstituteData } from "@/app/dashboard/institutes/data/schema";

// Room data types and interfaces matching backend DTOs
export interface RoomData {
  id: string;
  roomNumber: string;
  isLecture: boolean;
  isLaboratory: boolean;
  capacity?: number;
  equipment?: string;
  location?: string;
  institutePrimaryId?: string;
  instituteSecondaryId?: string;
  createdAt?: string;
  updatedAt?: string;
  institutePrimary?: InstituteData;
  instituteSecondary?: InstituteData;
  status?: "ACTIVE" | "INACTIVE";
}

export type CreateRoomRequest = Omit<
  RoomData,
  "id" | "createdAt" | "updatedAt" | "institutePrimary" | "instituteSecondary"
>;

export type UpdateRoomRequest = Omit<
  RoomData,
  "createdAt" | "updatedAt" | "institutePrimary" | "instituteSecondary"
>;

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
