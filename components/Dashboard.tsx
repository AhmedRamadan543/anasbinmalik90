
import React, { useState, useEffect } from 'react';
import { AttendanceRecord, AttendanceStatus } from '../types';
import { getAttendanceInsights } from '../services/geminiService';

interface DashboardProps {
  records: AttendanceRecord[];
  studentsCount: number;
}

const Dashboard: React.FC<DashboardProps> = ({ records, studentsCount }) => {
  const [aiInsight, setAiInsight] = useState<string>('جاري تحليل أنماط الحضور عبر الذكاء الاصطناعي...');
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const today = new Date().toISOString().split('T')[0];
  const todayRecords = records.filter(r => r.date === today);

  const stats = {
    present: todayRecords.filter(r => r.status === AttendanceStatus.PRESENT).length,
    absent: todayRecords.filter(r => r.status === AttendanceStatus.ABSENT).length,
    excused: todayRecords.filter(r => r.status === AttendanceStatus.EXCUSED).length,
    late: todayRecords.filter(r => r.status === AttendanceStatus.LATE).length,
  };

  const attendanceRate = todayRecords.length > 0
    ? Math.round(((stats.present + stats.late) / todayRecords.length) * 100) 
    : 0;

  // حساب الاتجاه (Trend) - مقارنة بمعدل الحضور العام
  const overallRate = records.length > 0 
    ? Math.round((records.filter(r => r.status === AttendanceStatus.PRESENT || r.status === AttendanceStatus.LATE).length / records.length) * 100)
    : 0;
  
  const isImproving = attendanceRate >= overallRate;

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadAI = async () => {
      const insight = await getAttendanceInsights(records);
      setAiInsight(insight);
    };
    loadAI();
  }, [records]);

  return (
    <div className="space-y-8 pb-10">
      {/* Smart Clock & Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
        <div>
          <h2 className="text-2xl font-black text-slate-800">مرحباً بك في أنظمة أنس بن مالك الذكية</h2>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">المعلم: الإدارة العامة للنظام</p>
        </div>
        <div className="text-center md:text-left bg-indigo-50 px-8 py-4 rounded-[2rem] border-2 border-indigo-100 shadow-inner">
          <p className="text-3xl font-black text-indigo-700 font-mono tracking-tighter">
            {currentTime.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </p>
          <p className="text-[10px] font-black text-indigo-400 mt-1 uppercase">
            {currentTime.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* AI Insight Section */}
        <div className="lg:col-span-2 relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-800 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-100">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <span className="bg-white/20 p-3 rounded-2xl text-2xl backdrop-blur-md">✨</span>
              <h2 className="text-xl font-black">تحليل الذكاء الاصطناعي المتقدم</h2>
            </div>
            <div className="bg-white/10 backdrop-blur-xl rounded-[2rem] p-8 border border-white/10 shadow-inner min-h-[200px]">
              <p className="text-blue-50 leading-relaxed font-bold whitespace-pre-wrap text-sm md:text-base">
                {aiInsight}
              </p>
            </div>
          </div>
        </div>

        {/* Attendance Pulse Card */}
        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm flex flex-col justify-center text-center">
          <div className="mb-6">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">نبض الانضباط اليومي</p>
            <div className="text-7xl font-black text-indigo-600 mb-2">{attendanceRate}%</div>
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-black ${isImproving ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
              <span>{isImproving ? '📈 متحسن' : '📉 منخفض'}</span>
              <span>مقارنة بالمعدل العام ({overallRate}%)</span>
            </div>
          </div>
          <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden shadow-inner">
            <div 
              className={`h-full transition-all duration-1000 ${isImproving ? 'bg-emerald-500' : 'bg-indigo-500'}`}
              style={{ width: `${attendanceRate}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="حاضر اليوم" value={stats.present} color="text-emerald-600" bg="bg-emerald-50" icon="✔️" />
        <StatCard label="غائب كلي" value={stats.absent} color="text-rose-600" bg="bg-rose-50" icon="❌" />
        <StatCard label="غياب بعذر" value={stats.excused} color="text-amber-600" bg="bg-amber-50" icon="📝" />
        <StatCard label="متأخر اليوم" value={stats.late} color="text-sky-600" bg="bg-sky-50" icon="⏳" />
      </div>

      <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
        <h3 className="text-lg font-black text-slate-800 mb-8 flex items-center gap-3">
          <span className="text-xl">📊</span> نظرة على إحصائيات النظام
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <InfoBox label="إجمالي الطلاب المسجلين" value={studentsCount} subLabel="طالب وطالبة" />
          <InfoBox label="سجلات الحضور المعتمدة اليوم" value={todayRecords.length} subLabel="سجل مكتمل" />
          <InfoBox label="إجمالي السجلات المؤرشفة" value={records.length} subLabel="سجل تاريخي" />
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, color, bg, icon }: any) => (
  <div className={`${bg} rounded-[2.5rem] p-8 text-center border-2 border-white shadow-sm transition-all hover:-translate-y-2 group`}>
    <span className="text-2xl mb-2 block group-hover:scale-125 transition-transform">{icon}</span>
    <p className={`text-4xl font-black ${color} mb-1`}>{value}</p>
    <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{label}</p>
  </div>
);

const InfoBox = ({ label, value, subLabel }: any) => (
  <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-center">
    <p className="text-[10px] font-black text-slate-400 uppercase mb-2">{label}</p>
    <p className="text-4xl font-black text-slate-800 mb-1">{value}</p>
    <p className="text-[10px] font-bold text-slate-400">{subLabel}</p>
  </div>
);

export default Dashboard;
