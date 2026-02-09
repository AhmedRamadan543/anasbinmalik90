
export enum AttendanceStatus {
  PRESENT = 'حاضر',
  ABSENT = 'غائب',
  EXCUSED = 'غائب بعذر',
  LATE = 'متأخر'
}

export type ReportType = 'daily' | 'weekly' | 'monthly' | 'term';

export interface Student {
  id: string;
  name: string;
  className: string;
  gender?: 'male' | 'female';
}

export interface Teacher {
  id: string;
  name: string;
  email?: string;
  subject?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  teacherName: string;
  status: AttendanceStatus;
  date: string;
  time: string;
}

export interface User {
  username: string;
  name: string;
  role: 'super_admin' | 'admin' | 'teacher';
  password?: string;
}

export type StatusColors = Record<AttendanceStatus, string>;

export type TabType = 'dashboard' | 'entry' | 'records' | 'analytics' | 'settings';
