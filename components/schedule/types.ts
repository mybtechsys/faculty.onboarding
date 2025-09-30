import type { Faculty, Room, Section } from "@/lib/types";

export type ScheduleContextType = 'main' | 'faculty' | 'room' | 'section';

export interface ScheduleContextConfig {
  type: ScheduleContextType;
  entityId?: string;
  entityData?: Faculty | Room | Section;
  
  // Feature flags
  features: {
    allowAdd: boolean;
    allowEdit: boolean;
    allowDelete: boolean;
    allowDuplicate: boolean;
    allowQuickAdd: boolean;
    allowExport: boolean;
    allowViewToggle: boolean;
    allowStatusToggle: boolean;
  };
  
  // UI Configuration
  ui: {
    title: string;
    subtitle?: string;
    showConfiguration: boolean;
    showFilters: boolean;
    showSearch: boolean;
    showStats: boolean;
    defaultView: 'calendar' | 'table';
    calendarConfig?: {
      highlightEntity?: boolean;
      showConflicts?: boolean;
      showCapacity?: boolean;
    };
  };
  
  // Data Configuration
  data: {
    preFilters?: Record<string, any>;
    requiredFields?: string[];
    hiddenFields?: string[];
    readOnlyFields?: string[];
    defaultValues?: Record<string, any>;
  };
}

export interface ScheduleViewDto {
  entityId: string;
  entityName: string;
  entityType: string;
  semester?: string;
  schedules: ScheduleViewItemDto[];
  metadata: {
    totalClasses: number;
    totalHours: number;
    department?: string;
    primaryLocation?: string;
    // Creator information (from first schedule)
    createdById?: string;
    createdByName?: string;
    createdByType?: string;
  };
}

export interface ScheduleViewItemDto {
  id: string;
  day: string;
  timeSlot: string;
  startTime: string;
  endTime: string;
  courseCode: string;
  courseName: string;
  subjectId?: string;
  subjectName?: string;
  room?: string;
  faculty?: string;
  section?: string;
  studentGroup?: string;
  deliveryMode: string;
  enrolledStudents: number;
  capacity: number;
  isOverload?: boolean;
  modality?: string;
  roomId?: string;
  facultyId?: string;
  sectionId?: string;
  courseId?: string;
  units?: number;
  setType?: string;
  isSplitSchedule?: boolean;
  parentScheduleId?: string;
}