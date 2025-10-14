export interface ScheduleViewItem {
  id: string;
  day: string;
  timeSlot: string;
  startTime: string;
  endTime: string;
  // Subject is primary source - show subject info first
  subjectCode?: string;
  subjectName?: string;
  // Course info for backward compatibility
  courseCode?: string;
  courseName?: string;
  faculty?: string;
  room?: string;
  section?: string;
  studentGroup?: string;
  deliveryMode: string;
  modality?: string; // ONLINE, FACE_TO_FACE, HYBRID, etc.
  enrolledStudents?: number;
  capacity?: number;
  units?: number;
  lec?: number;  // Lecture hours for contact hours calculation
  lab?: number;  // Laboratory hours for contact hours calculation
  prep?: number; // Preparation hours for contact hours calculation
  isOverload?: boolean;
  isSplitSchedule?: boolean;
  parentScheduleId?: string;
}

export interface ScheduleMetadata {
  totalClasses: number;
  totalHours: number;
  primaryLocation?: string;
  department?: string;
  // Creator information (from first schedule)
  createdById?: string;
  createdByName?: string;
  createdByType?: string;
}

export interface ScheduleView {
  entityId: string;
  entityName: string;
  entityType: 'FACULTY' | 'ROOM' | 'SECTION';
  semester: string;
  schedules: ScheduleViewItem[];
  metadata: ScheduleMetadata;
}

export interface FacultySchedule {
  facultyId: string;
  facultyName: string;
  semester: string;
  schedules: ScheduleViewItem[];
}