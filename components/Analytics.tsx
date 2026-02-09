
import React, { useState, useMemo } from 'react';
import { AttendanceRecord, AttendanceStatus, Student } from '../types';

interface AnalyticsProps {
  records: AttendanceRecord[];
  students: Student[];
  classes: string[];
}

const Analytics: React.FC<AnalyticsProps> = ({ records, students, classes }) => {
  const [selectedStudentId, setSelectedStudentId] = useState('');

  const studentAnalytics = useMemo(() => {
    if (!selectedStudentId) return null;
    const studentRecords = records.filter(r => r.studentId === selectedStudentId);
    const total = studentRecords.length;
    
    if (total === 0) return { present: 0, absent: 0, excused: 0, late: 0, rate: 0, total: 0 };

    // الحاضر والمتأخر يحتسبان ضمن معدل الانضباط بالحضور
    const effectivePresent = studentRecords.filter(r => 
      r.status === AttendanceStatus.PRESENT || r.status === AttendanceStatus.LATE
    ).length;

    return {
      present: studentRecords.filter(r => r.status === AttendanceStatus.PRESENT).length,
      absent: studentRecords.filter(r => r.status === AttendanceStatus.ABSENT).length,
      excused: studentRecords.filter(r => r.status === AttendanceStatus.EXCUSED).length,
      late: studentRecords.filter(r => r.status === AttendanceStatus.LATE).length,
      rate: Math.round((effectivePresent / total) * 100),
      total
    };
  }, [selectedStudentId, records]);

  return (
    <div className="space-y-10">
      {/* Student Deep Dive */}
      <section className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100">
        <h3 className="text-2xl font-black text-slate-800 mb-8 flex items-center gap-3">
          <span className="bg-indigo-50 p-3 rounded-2xl text-2xl">👤</span>
          تحليل ملف الطالب الشخصي
        </h3>
        
        <div className="mb-10 max-w-2xl">
          <label className="block text-[10px] font-black text-slate-400 mb-3 mr-2 uppercase tracking-widest">اختر الطالب لعرض سجله التحليلي</label>
          <select 
            className="w-full bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] px-6 py-5 outline-none focus:border-indigo-500 font-bold transition-all shadow-sm appearance-none"
            value={selectedStudentId}
            onChange={e => setSelectedStudentId(e.target.value)}
          >
            <option value="">--- ابحث عن الطالب في القائمة ---</option>
            {students.map(s => <option key={s.id} value={s.id}>{s.name} (صف {s.className})</option>)}
          </select>
        </div>

        {studentAnalytics ? (
          <div className="animate-fade-in">
            {studentAnalytics.total > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard label="أيام الحضور" value={studentAnalytics.present} color="text-emerald-600" />
                <StatCard label="أيام الغياب" value={studentAnalytics.absent} color="text-rose-600" />
                <StatCard label="غياب بعذر" value={studentAnalytics.excused} color="text-amber-600" />
                <StatCard label="مرات التأخير" value={studentAnalytics.late} color="text-sky-600" />
                
                <div className="md:col-span-2 lg:col-span-4 mt-8 p-10 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-[3rem] border border-indigo-100 shadow-inner">
                  <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                    <div className="text-center md:text-right">
                      <h4 className="font-black text-indigo-900 text-2xl mb-1">معدل الانضباط الدراسي</h4>
                      <p className="text-sm font-bold text-indigo-400">تحليل تراكمي بناءً على {studentAnalytics.total} سجلات (يشمل التأخير)</p>
                    </div>
                    <div className="text-6xl font-black text-indigo-600 drop-shadow-md">{studentAnalytics.rate}%</div>
                  </div>
                  <div className="w-full bg-white/50 rounded-full h-8 overflow-hidden shadow-inner p-1">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 flex items-center justify-center shadow-lg
                        ${studentAnalytics.rate > 90 ? 'bg-emerald-500' : studentAnalytics.rate > 75 ? 'bg-indigo-500' : 'bg-rose-500'}`}
                      style={{ width: `${studentAnalytics.rate}%` }}
                    >
                      {studentAnalytics.rate > 15 && <span className="text-[10px] font-black text-white px-2">مستوى الالتزام</span>}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                <p className="text-5xl mb-4 opacity-20">📉</p>
                <p className="text-slate-400 font-black">لا توجد سجلات حضور لهذا الطالب حتى الآن</p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-100 group">
            <p className="text-6xl mb-6 opacity-20 group-hover:scale-110 transition-transform duration-500">📊</p>
            <p className="font-black text-slate-300">اختر طالباً للبدء في تحليل البيانات</p>
          </div>
        )}
      </section>

      {/* Class Statistics */}
      <section className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100">
        <h3 className="text-2xl font-black text-slate-800 mb-10 flex items-center gap-3">
          <span className="bg-emerald-50 p-3 rounded-2xl text-2xl">🏫</span>
          إحصائيات الصفوف الدراسية المقارنة
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {classes.map(cls => {
            const classRecords = records.filter(r => r.className === cls);
            const total = classRecords.length;
            const effectivePresent = classRecords.filter(r => 
              r.status === AttendanceStatus.PRESENT || r.status === AttendanceStatus.LATE
            ).length;
            const rate = total > 0 ? Math.round((effectivePresent / total) * 100) : 0;
            const classStudents = students.filter(s => s.className === cls).length;
            
            return (
              <div key={cls} className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex flex-col justify-between hover:bg-white hover:shadow-xl transition-all hover:-translate-y-2 group">
                <div className="mb-6">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-black text-slate-800 text-xl">{cls}</h4>
                    <span className="text-[10px] font-black bg-white px-3 py-1 rounded-full text-slate-400 shadow-sm">{classStudents} طالب</span>
                  </div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">مستوى الانضباط العام (الحضور + التأخير)</p>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between text-xs font-black">
                    <span className="text-slate-500 uppercase tracking-tighter">معدل الانضباط</span>
                    <span className={rate < 70 ? 'text-rose-600' : 'text-emerald-600'}>{rate}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 group-hover:shadow-[0_0_15px_rgba(0,0,0,0.1)] ${rate < 70 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                      style={{ width: `${rate}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

const StatCard = ({ label, value, color }: any) => (
  <div className="bg-slate-50 border-2 border-slate-100 p-8 rounded-[2.5rem] text-center shadow-sm hover:bg-white transition-all group">
    <p className={`text-5xl font-black ${color} mb-2 group-hover:scale-110 transition-transform`}>{value}</p>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
  </div>
);

export default Analytics;
