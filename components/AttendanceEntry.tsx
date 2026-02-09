
import React, { useState, useEffect, useMemo } from 'react';
import { Student, Teacher, AttendanceRecord, AttendanceStatus, User, StatusColors } from '../types';

interface AttendanceEntryProps {
  students: Student[];
  teachers: Teacher[];
  classes: string[];
  onSave: (records: AttendanceRecord[]) => void;
  currentUser: User;
  statusColors: StatusColors;
}

const AttendanceEntry: React.FC<AttendanceEntryProps> = ({ students, teachers, classes, onSave, currentUser, statusColors }) => {
  const [selectedClass, setSelectedClass] = useState(() => {
    return localStorage.getItem('abm_last_selected_class') || '';
  });
  const [selectedTeacher, setSelectedTeacher] = useState(currentUser.role === 'teacher' ? currentUser.name : '');
  const [classStudents, setClassStudents] = useState<Student[]>([]);
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [submitted, setSubmitted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleClassChange = (value: string) => {
    setSelectedClass(value);
    setSearchTerm('');
    if (value) {
      localStorage.setItem('abm_last_selected_class', value);
    }
  };

  useEffect(() => {
    const filtered = students.filter(s => s.className === selectedClass);
    setClassStudents(filtered);
    
    const initialStatuses: Record<string, AttendanceStatus> = {};
    filtered.forEach(s => {
      initialStatuses[s.id] = AttendanceStatus.PRESENT;
    });
    setStatuses(initialStatuses);
  }, [selectedClass, students]);

  const summary = useMemo(() => {
    const counts: Record<AttendanceStatus, number> = {
      [AttendanceStatus.PRESENT]: 0,
      [AttendanceStatus.ABSENT]: 0,
      [AttendanceStatus.EXCUSED]: 0,
      [AttendanceStatus.LATE]: 0,
    };
    
    Object.values(statuses).forEach(status => {
      const s = status as AttendanceStatus;
      if (counts[s] !== undefined) {
        counts[s]++;
      }
    });
    return counts;
  }, [statuses]);

  const filteredStudents = useMemo(() => {
    return classStudents.filter(s => s.name.includes(searchTerm));
  }, [classStudents, searchTerm]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setStatuses(prev => ({ ...prev, [studentId]: status }));
  };

  const markAllPresent = () => {
    const allPresent: Record<string, AttendanceStatus> = {};
    classStudents.forEach(s => {
      allPresent[s.id] = AttendanceStatus.PRESENT;
    });
    setStatuses(allPresent);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass || !selectedTeacher) return;

    const today = new Date().toISOString().split('T')[0];
    const time = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

    const newRecords: AttendanceRecord[] = classStudents.map(student => ({
      id: `${Date.now()}-${student.id}`,
      studentId: student.id,
      studentName: student.name,
      className: selectedClass,
      teacherName: selectedTeacher,
      status: statuses[student.id] || AttendanceStatus.PRESENT,
      date: today,
      time: time,
    }));

    onSave(newRecords);
    setSubmitted(true);
    
    setTimeout(() => {
      setSubmitted(false);
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl shadow-slate-200/50 border border-slate-100">
        <div className="mb-10 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-right">
            <h2 className="text-3xl font-black text-slate-800 mb-2">رصد الحضور اليومي</h2>
            <p className="text-slate-400 font-medium">سجل حالة الطلاب بلمسة واحدة</p>
          </div>
          {selectedClass && classStudents.length > 0 && (
            <button 
              type="button"
              onClick={markAllPresent}
              className="bg-emerald-50 text-emerald-600 border-2 border-emerald-100 px-6 py-3 rounded-2xl font-black hover:bg-emerald-100 transition-all text-sm flex items-center gap-2"
            >
              <span>✅</span> رصد الجميع حضور
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">الصف الدراسي</label>
              <div className="relative">
                <select 
                  value={selectedClass} 
                  onChange={(e) => handleClassChange(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-100 focus:border-indigo-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all font-black text-slate-800 appearance-none shadow-sm"
                  required
                >
                  <option value="" className="text-slate-400">-- اختر الصف الدراسي --</option>
                  {classes.map(c => <option key={c} value={c} className="text-slate-800">{c}</option>)}
                </select>
                <div className="absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none text-indigo-400">▼</div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">المعلم المسؤول</label>
              <div className="relative">
                <select 
                  value={selectedTeacher} 
                  onChange={(e) => setSelectedTeacher(e.target.value)}
                  disabled={currentUser.role === 'teacher'}
                  className="w-full bg-slate-50 border-2 border-slate-100 focus:border-indigo-500 focus:bg-white rounded-2xl px-5 py-4 outline-none transition-all font-black text-slate-800 appearance-none shadow-sm disabled:opacity-60"
                  required
                >
                  <option value="" className="text-slate-400">-- اختر المعلم --</option>
                  {teachers.map(t => <option key={t.id} value={t.name} className="text-slate-800">{t.name}</option>)}
                </select>
                <div className="absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none text-indigo-400">▼</div>
              </div>
            </div>
          </div>

          {selectedClass && classStudents.length > 0 && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-3xl border border-slate-100">
                <SummaryItem count={summary[AttendanceStatus.PRESENT]} label="حاضر" color={statusColors[AttendanceStatus.PRESENT]} />
                <SummaryItem count={summary[AttendanceStatus.LATE]} label="متأخر" color={statusColors[AttendanceStatus.LATE]} />
                <SummaryItem count={summary[AttendanceStatus.ABSENT]} label="غائب" color={statusColors[AttendanceStatus.ABSENT]} />
                <SummaryItem count={summary[AttendanceStatus.EXCUSED]} label="بعذر" color={statusColors[AttendanceStatus.EXCUSED]} />
              </div>

              <div className="relative">
                <input 
                  type="text"
                  placeholder="ابحث عن اسم طالب محدد..."
                  className="w-full bg-white border-2 border-slate-100 rounded-2xl px-12 py-4 outline-none focus:border-indigo-500 transition-all font-bold text-slate-600 shadow-sm"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
                <span className="absolute right-5 top-1/2 -translate-y-1/2 text-xl grayscale opacity-50">🔍</span>
              </div>

              <div className="grid gap-3 max-h-[500px] overflow-y-auto custom-scrollbar p-1">
                {filteredStudents.map(student => (
                  <div key={student.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 bg-white rounded-[2rem] border-2 border-slate-50 hover:border-indigo-100 hover:shadow-lg hover:shadow-slate-100/50 transition-all gap-4 group">
                    <span className="font-black text-slate-800 text-lg">{student.name}</span>
                    <div className="flex gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar">
                      {Object.values(AttendanceStatus).map(status => {
                        const isSelected = statuses[student.id] === status;
                        const color = statusColors[status];
                        return (
                          <button
                            key={status}
                            type="button"
                            onClick={() => handleStatusChange(student.id, status)}
                            style={{ 
                              borderColor: isSelected ? color : 'transparent',
                              backgroundColor: isSelected ? `${color}20` : '#f8fafc',
                              color: isSelected ? color : '#94a3b8'
                            }}
                            className={`flex-1 sm:flex-none px-4 py-3 rounded-2xl text-[10px] font-black transition-all whitespace-nowrap border-2
                              ${isSelected ? 'scale-105 shadow-md' : 'hover:border-slate-200'}`}
                          >
                            {status}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={submitted}
                className={`w-full py-5 rounded-[2rem] text-white font-black text-xl shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3
                  ${submitted 
                    ? 'bg-emerald-500 shadow-emerald-100' 
                    : 'bg-indigo-600 shadow-indigo-100 hover:bg-indigo-700'}`}
              >
                {submitted ? '✅ تم حفظ البيانات بنجاح' : '💾 اعتماد سجل الحضور اليوم'}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

const SummaryItem = ({ count, label, color }: { count: number; label: string; color: string }) => (
  <div className="text-center p-2 rounded-2xl bg-white shadow-sm border border-slate-50">
    <p style={{ color }} className="font-black text-xl">{count}</p>
    <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{label}</p>
  </div>
);

export default AttendanceEntry;
