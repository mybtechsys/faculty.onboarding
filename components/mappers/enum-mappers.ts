import {
  DayOfWeekLabels,
  DegreeLevelLabels,
  DesignationLabels,
  FacultyTypeLabels,
  ModalityLabels,
  RoomTypeLabels,
  SemesterLabels,
  StatusLabels,
  UserPositionLabels,
  YearLevelLabels,
  ScheduleStatusLabels,
  SetTypeLabels,
  getEnumLabel,
} from "@/lib/constants/enums";

// Mapper functions for each enum type

export function mapDayOfWeek(value: string | null | undefined): string {
  return getEnumLabel(DayOfWeekLabels, value);
}

export function mapDegreeLevel(value: string | null | undefined): string {
  return getEnumLabel(DegreeLevelLabels, value);
}

export function mapDesignation(value: string | null | undefined): string {
  return getEnumLabel(DesignationLabels, value);
}

export function mapFacultyType(value: string | null | undefined): string {
  return getEnumLabel(FacultyTypeLabels, value);
}

export function mapModality(value: string | null | undefined): string {
  return getEnumLabel(ModalityLabels, value);
}

export function mapRoomType(value: string | null | undefined): string {
  return getEnumLabel(RoomTypeLabels, value);
}

export function mapSemester(value: string | null | undefined): string {
  return getEnumLabel(SemesterLabels, value);
}

export function mapStatus(value: string | null | undefined): string {
  return getEnumLabel(StatusLabels, value);
}

export function mapUserPosition(value: string | null | undefined): string {
  return getEnumLabel(UserPositionLabels, value);
}

export function mapYearLevel(value: string | null | undefined): string {
  return getEnumLabel(YearLevelLabels, value);
}

export function mapScheduleStatus(value: string | null | undefined): string {
  return getEnumLabel(ScheduleStatusLabels, value);
}

export function mapSetType(value: string | null | undefined): string {
  return getEnumLabel(SetTypeLabels, value);
}

// Generic mapper function that accepts the enum type
export type EnumType = 
  | "dayOfWeek"
  | "degreeLevel"
  | "designation"
  | "facultyType"
  | "modality"
  | "roomType"
  | "semester"
  | "status"
  | "userPosition"
  | "yearLevel"
  | "scheduleStatus"
  | "setType";

export function mapEnumValue(type: EnumType, value: string | null | undefined): string {
  switch (type) {
    case "dayOfWeek":
      return mapDayOfWeek(value);
    case "degreeLevel":
      return mapDegreeLevel(value);
    case "designation":
      return mapDesignation(value);
    case "facultyType":
      return mapFacultyType(value);
    case "modality":
      return mapModality(value);
    case "roomType":
      return mapRoomType(value);
    case "semester":
      return mapSemester(value);
    case "status":
      return mapStatus(value);
    case "userPosition":
      return mapUserPosition(value);
    case "yearLevel":
      return mapYearLevel(value);
    case "scheduleStatus":
      return mapScheduleStatus(value);
    case "setType":
      return mapSetType(value);
    default:
      return value || "N/A";
  }
}

// Helper function to get enum options for select dropdowns
export function getEnumOptions(enumLabels: Record<string, string>, sortAlphabetically = false) {
  const options = Object.entries(enumLabels).map(([value, label]) => ({
    value,
    label,
  }));
  
  if (sortAlphabetically) {
    return options.sort((a, b) => a.label.localeCompare(b.label));
  }
  
  return options;
}

// Pre-configured enum options for dropdowns
export const dayOfWeekOptions = getEnumOptions(DayOfWeekLabels);
export const degreeLevelOptions = getEnumOptions(DegreeLevelLabels);
export const designationOptions = getEnumOptions(DesignationLabels, true); // Sort alphabetically
export const facultyTypeOptions = getEnumOptions(FacultyTypeLabels);
export const modalityOptions = getEnumOptions(ModalityLabels);
export const roomTypeOptions = getEnumOptions(RoomTypeLabels);
export const semesterOptions = getEnumOptions(SemesterLabels);
export const statusOptions = getEnumOptions(StatusLabels);
export const userPositionOptions = getEnumOptions(UserPositionLabels);
export const yearLevelOptions = getEnumOptions(YearLevelLabels);
export const scheduleStatusOptions = getEnumOptions(ScheduleStatusLabels);
export const setTypeOptions = getEnumOptions(SetTypeLabels);