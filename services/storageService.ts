
import { Student, Teacher, AttendanceRecord, User, StatusColors } from '../types';
import { INITIAL_STUDENTS, INITIAL_TEACHERS, INITIAL_CLASSES, DEFAULT_STATUS_COLORS } from '../constants';

const KEYS = {
  STUDENTS: 'abm_students_data_v4',
  TEACHERS: 'abm_teachers_data_v4',
  RECORDS: 'abm_records_data_v4',
  CLASSES: 'abm_classes_data_v4',
  USERS: 'abm_users_data_v4',
  COLORS: 'abm_status_colors_v4'
};

export const storage = {
  getStudents: (): Student[] => {
    const data = localStorage.getItem(KEYS.STUDENTS);
    return data ? JSON.parse(data) : INITIAL_STUDENTS;
  },
  saveStudents: (data: Student[]) => localStorage.setItem(KEYS.STUDENTS, JSON.stringify(data)),

  getTeachers: (): Teacher[] => {
    const data = localStorage.getItem(KEYS.TEACHERS);
    return data ? JSON.parse(data) : INITIAL_TEACHERS;
  },
  saveTeachers: (data: Teacher[]) => localStorage.setItem(KEYS.TEACHERS, JSON.stringify(data)),

  getClasses: (): string[] => {
    const data = localStorage.getItem(KEYS.CLASSES);
    return data ? JSON.parse(data) : INITIAL_CLASSES;
  },
  saveClasses: (data: string[]) => localStorage.setItem(KEYS.CLASSES, JSON.stringify(data)),

  getRecords: (): AttendanceRecord[] => {
    const data = localStorage.getItem(KEYS.RECORDS);
    return data ? JSON.parse(data) : [];
  },
  saveRecords: (data: AttendanceRecord[]) => localStorage.setItem(KEYS.RECORDS, JSON.stringify(data)),

  getUsers: (): User[] => {
    const data = localStorage.getItem(KEYS.USERS);
    const initialUser: User = { 
      username: 'admin', 
      password: '123', 
      name: 'المدير العام', 
      role: 'super_admin' 
    };
    return data ? JSON.parse(data) : [initialUser];
  },
  saveUsers: (data: User[]) => localStorage.setItem(KEYS.USERS, JSON.stringify(data)),

  getColors: (): StatusColors => {
    const data = localStorage.getItem(KEYS.COLORS);
    return data ? JSON.parse(data) : DEFAULT_STATUS_COLORS;
  },
  saveColors: (data: StatusColors) => localStorage.setItem(KEYS.COLORS, JSON.stringify(data)),

  // ميزات التصدير والاستيراد للعمل "أونلاين"
  exportFullDatabase: () => {
    const fullData = {
      students: storage.getStudents(),
      teachers: storage.getTeachers(),
      records: storage.getRecords(),
      classes: storage.getClasses(),
      users: storage.getUsers(),
      colors: storage.getColors(),
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(fullData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ABM_System_Backup_${new Date().toLocaleDateString('ar-EG')}.json`;
    link.click();
  },

  importFullDatabase: (jsonData: string) => {
    try {
      const data = JSON.parse(jsonData);
      if (data.students) storage.saveStudents(data.students);
      if (data.teachers) storage.saveTeachers(data.teachers);
      if (data.records) storage.saveRecords(data.records);
      if (data.classes) storage.saveClasses(data.classes);
      if (data.users) storage.saveUsers(data.users);
      if (data.colors) storage.saveColors(data.colors);
      return true;
    } catch (e) {
      console.error("Import Error:", e);
      return false;
    }
  },

  clearAll: () => {
    if (!confirm('سيتم مسح كافة البيانات والعودة لضبط المصنع، هل أنت متأكد؟')) return;
    Object.values(KEYS).forEach(key => localStorage.removeItem(key));
    window.location.reload();
  }
};
