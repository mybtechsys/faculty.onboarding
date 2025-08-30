export interface ScheduleViewItem {
  id: string;
  day: string;
  timeSlot: string;
  startTime: string;
  endTime: string;
  courseCode: string;
  courseName: string;
  faculty?: string;
  room?: string;
  section?: string;
  studentGroup?: string;
  deliveryMode: string;
  enrolledStudents?: number;
  capacity?: number;
  units?: number;
  isOverload?: boolean;
}

export interface ScheduleMetadata {
  totalClasses: number;
  totalHours: number;
  primaryLocation?: string;
  department?: string;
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