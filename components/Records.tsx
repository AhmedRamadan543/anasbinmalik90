
import React, { useState, useMemo } from 'react';
import { AttendanceRecord, AttendanceStatus, StatusColors, ReportType, Student } from '../types';

interface RecordsProps {
  records: AttendanceRecord[];
  students: Student[];
  onDelete: (id: string) => void;
  statusColors: StatusColors;
}

const Records: React.FC<RecordsProps> = ({ records, students, onDelete, statusColors }) => {
  const [reportType, setReportType] = useState<ReportType>('daily');
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterClass, setFilterClass] = useState('');
  const [filterGender, setFilterGender] = useState<'all' | 'male' | 'female'>('all');
  const [absentThreshold, setAbsentThreshold] = useState(0);
  
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>({
    name: true,
    class: true,
    teacher: true,
    status: true,
    date: true,
    gender: true,
    consecutive: true
  });

  const getConsecutiveAbsences = (studentId: string, upToDate: string) => {
    const studentRecords = records
      .filter(r => r.studentId === studentId && r.date <= upToDate)
      .sort((a, b) => b.date.localeCompare(a.date));
    
    let count = 0;
    for (const record of studentRecords) {
      if (record.status === AttendanceStatus.ABSENT) count++;
      else break;
    }
    return count;
  };

  const filtered = useMemo(() => {
    return records.filter(r => {
      // 1. التاريخ حسب نوع التقرير
      const matchDate = !filterDate || (
        reportType === 'daily' ? r.date === filterDate :
        reportType === 'weekly' ? (new Date(r.date) >= new Date(new Date(filterDate).setDate(new Date(filterDate).getDate() - 7)) && r.date <= filterDate) :
        reportType === 'monthly' ? r.date.startsWith(filterDate.substring(0, 7)) :
        true
      );
      
      // 2. الصف
      const matchClass = !filterClass || r.className === filterClass;
      
      // 3. النوع (الجنس)
      const student = students.find(s => s.id === r.studentId);
      const matchGender = filterGender === 'all' || student?.gender === filterGender;
      
      // 4. عتبة الغياب المتكرر
      const consecutive = getConsecutiveAbsences(r.studentId, r.date);
      const matchThreshold = absentThreshold === 0 || consecutive >= absentThreshold;
      
      return matchDate && matchClass && matchGender && matchThreshold;
    });
  }, [records, students, filterDate, filterClass, filterGender, absentThreshold, reportType]);

  const uniqueClasses = Array.from(new Set(records.map(r => r.className)));

  const toggleColumn = (col: string) => {
    setVisibleColumns(prev => ({ ...prev, [col]: !prev[col] }));
  };

  const exportToCSV = () => {
    const headers = [];
    if (visibleColumns.name) headers.push("الاسم");
    if (visibleColumns.class) headers.push("الصف");
    if (visibleColumns.status) headers.push("الحالة");
    if (visibleColumns.date) headers.push("التاريخ");
    if (visibleColumns.teacher) headers.push("المعلم");
    if (visibleColumns.gender) headers.push("النوع");

    const rows = filtered.map(r => {
      const student = students.find(s => s.id === r.studentId);
      const row = [];
      if (visibleColumns.name) row.push(`"${r.studentName}"`);
      if (visibleColumns.class) row.push(`"${r.className}"`);
      if (visibleColumns.status) row.push(`"${r.status}"`);
      if (visibleColumns.date) row.push(`"${r.date}"`);
      if (visibleColumns.teacher) row.push(`"${r.teacherName}"`);
      if (visibleColumns.gender) row.push(`"${student?.gender === 'female' ? 'أنثى' : 'ذكر'}"`);
      return row.join(",");
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `تقرير_الحضور_${reportType}_${filterDate}.csv`;
    link.click();
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Selection & Column Controls */}
      <div className="bg-white p-10 rounded-[3.5rem] shadow-xl border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex gap-4 bg-slate-50 p-2 rounded-2xl">
          {(['daily', 'weekly', 'monthly', 'term'] as ReportType[]).map(type => (
            <button
              key={type}
              onClick={() => setReportType(type)}
              className={`px-6 py-3 rounded-xl font-black text-xs transition-all ${reportType === type ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-400 hover:bg-slate-100'}`}
            >
              {type === 'daily' ? 'يومي' : type === 'weekly' ? 'أسبوعي' : type === 'monthly' ? 'شهري' : 'فصلي'}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-4 items-center">
          <div className="relative group">
            <button className="bg-slate-50 border-2 border-slate-100 px-6 py-3 rounded-xl font-black text-xs text-slate-600 flex items-center gap-2 hover:bg-white hover:border-indigo-100 transition-all shadow-sm">
              ⚙️ تخصيص الأعمدة
            </button>
            <div className="absolute top-full right-0 mt-3 w-64 bg-white border border-slate-100 shadow-2xl rounded-[2rem] p-5 hidden group-hover:block z-50 animate-fade-in border-t-4 border-t-indigo-500">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">إظهار/إخفاء الأعمدة</p>
              <div className="space-y-1">
                {Object.keys(visibleColumns).map(col => (
                  <label key={col} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors">
                    <input type="checkbox" checked={visibleColumns[col]} onChange={() => toggleColumn(col)} className="w-4 h-4 rounded-lg accent-indigo-600" />
                    <span className="text-xs font-bold text-slate-600">
                      {col === 'name' ? 'اسم الطالب' : col === 'class' ? 'الصف الدراسي' : col === 'teacher' ? 'المعلم المسؤول' : col === 'status' ? 'الحالة' : col === 'date' ? 'التاريخ' : col === 'gender' ? 'النوع (جنس)' : 'الغياب المتكرر'}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <button onClick={exportToCSV} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-black text-xs shadow-xl shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all">تصدير التقارير</button>
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="bg-slate-900 text-white p-10 rounded-[3.5rem] shadow-2xl grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-indigo-300 uppercase mr-2 tracking-widest">التاريخ المرجعي</label>
          <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-sm text-white focus:border-indigo-400 outline-none transition-all" />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-indigo-300 uppercase mr-2 tracking-widest">الصف</label>
          <select value={filterClass} onChange={e => setFilterClass(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-sm text-white appearance-none focus:border-indigo-400 outline-none transition-all">
            <option value="" className="text-slate-800">جميع الصفوف</option>
            {uniqueClasses.map(c => <option key={c} value={c} className="text-slate-800">{c}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-indigo-300 uppercase mr-2 tracking-widest">تصفية حسب النوع</label>
          <select value={filterGender} onChange={e => setFilterGender(e.target.value as any)} className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-sm text-white appearance-none focus:border-indigo-400 outline-none transition-all">
            <option value="all" className="text-slate-800">الكل</option>
            <option value="male" className="text-slate-800">ذكر 👦</option>
            <option value="female" className="text-slate-800">أنثى 👧</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-indigo-300 uppercase mr-2 tracking-widest">عتبة الغياب (متتالي)</label>
          <div className="relative">
            <input type="number" min="0" placeholder="مثلاً: 3" value={absentThreshold} onChange={e => setAbsentThreshold(parseInt(e.target.value) || 0)} className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-sm text-white focus:border-indigo-400 outline-none transition-all" />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-white/30">أيام</span>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-[3.5rem] shadow-xl border border-slate-100 overflow-hidden animate-fade-in">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                {visibleColumns.name && <th className="px-10 py-8">اسم الطالب</th>}
                {visibleColumns.class && <th className="px-10 py-8">الصف الدراسي</th>}
                {visibleColumns.teacher && <th className="px-10 py-8">بإشراف المعلم</th>}
                {visibleColumns.status && <th className="px-10 py-8 text-center">الحالة</th>}
                {visibleColumns.date && <th className="px-10 py-8">التاريخ</th>}
                {visibleColumns.gender && <th className="px-10 py-8 text-center">النوع</th>}
                {visibleColumns.consecutive && <th className="px-10 py-8 text-center">الغياب المتراكم</th>}
                <th className="px-10 py-8 text-center">تحكم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(record => {
                const consecutive = getConsecutiveAbsences(record.studentId, record.date);
                const student = students.find(s => s.id === record.studentId);
                return (
                  <tr key={record.id} className="hover:bg-slate-50/50 transition-colors group">
                    {visibleColumns.name && (
                      <td className="px-10 py-6">
                        <div className="font-black text-slate-800 flex items-center gap-2">
                          {record.studentName}
                          {consecutive >= 3 && <span className="text-rose-500 text-xs" title="غياب متكرر">⚠️</span>}
                        </div>
                      </td>
                    )}
                    {visibleColumns.class && <td className="px-10 py-6 text-slate-500 font-bold text-sm">{record.className}</td>}
                    {visibleColumns.teacher && <td className="px-10 py-6 text-slate-400 text-[10px] font-black uppercase tracking-tight">{record.teacherName}</td>}
                    {visibleColumns.status && (
                      <td className="px-10 py-6 text-center">
                        <span 
                          style={{ 
                            color: statusColors[record.status], 
                            backgroundColor: `${statusColors[record.status]}12`, 
                            borderColor: `${statusColors[record.status]}30` 
                          }}
                          className="px-4 py-2 rounded-xl text-[10px] font-black border-2 inline-block min-w-[90px]"
                        >
                          {record.status}
                        </span>
                      </td>
                    )}
                    {visibleColumns.date && <td className="px-10 py-6 text-xs font-black text-slate-600">{record.date}</td>}
                    {visibleColumns.gender && (
                      <td className="px-10 py-6 text-center">
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black ${student?.gender === 'female' ? 'bg-rose-50 text-rose-500' : 'bg-blue-50 text-blue-500'}`}>
                          {student?.gender === 'female' ? 'أنثى 👧' : 'ذكر 👦'}
                        </span>
                      </td>
                    )}
                    {visibleColumns.consecutive && (
                      <td className="px-10 py-6 text-center">
                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black transition-all ${consecutive >= 3 ? 'bg-rose-600 text-white shadow-md shadow-rose-100' : 'bg-slate-100 text-slate-400'}`}>
                          {consecutive > 0 ? `${consecutive} يوم` : '0'}
                        </span>
                      </td>
                    )}
                    <td className="px-10 py-6 text-center">
                      <button onClick={() => onDelete(record.id)} className="p-3 text-rose-200 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100">🗑️</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!filtered.length && (
            <div className="p-24 text-center">
              <div className="text-6xl mb-6 opacity-20">🔎</div>
              <p className="text-slate-300 font-black text-lg">لم يتم العثور على أي سجلات تطابق الفلاتر الحالية</p>
              <button onClick={() => { setFilterClass(''); setFilterGender('all'); setAbsentThreshold(0); }} className="text-indigo-500 font-bold text-sm mt-4 hover:underline">إعادة ضبط الفلاتر</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Records;
