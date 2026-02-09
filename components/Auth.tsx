
import React, { useState } from 'react';
import { User, Teacher } from '../types';

interface AuthProps {
  onLogin: (user: User) => void;
  teachers: Teacher[];
  users: User[];
}

const Auth: React.FC<AuthProps> = ({ onLogin, teachers, users }) => {
  const [view, setView] = useState<'selection' | 'admin' | 'teacher'>('selection');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;

    const found = users.find(u => u.username === username && u.password === password);
    if (found) {
      onLogin(found);
    } else {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleTeacherLogin = (teacher: Teacher) => {
    onLogin({
      username: `teacher_${teacher.id}`,
      name: teacher.name,
      role: 'teacher'
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-blue-700 to-slate-900 p-6">
      <div className="bg-white rounded-[3rem] p-10 md:p-16 max-w-2xl w-full shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600"></div>
        
        <div className="relative z-10">
          <div className="text-center mb-12">
            <div className="inline-block p-4 bg-slate-50 rounded-[2rem] shadow-inner mb-6">
              <img 
                src="https://c.top4top.io/p_3688f6pyh1.png" 
                alt="School Logo" 
                className="w-24 h-24 object-contain" 
              />
            </div>
            <h1 className="text-4xl font-black text-slate-800 mb-2">منصة أنس بن مالك الذكية</h1>
            <p className="text-slate-400 font-bold tracking-widest uppercase text-xs">نظام إدارة الحضور والغياب المطور</p>
          </div>

          {view === 'selection' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in">
              <LoginButton 
                title="مدير النظام" 
                subtitle="دخول الإدارة والتقارير"
                icon="👩‍💼" 
                color="bg-blue-600 shadow-blue-200"
                onClick={() => setView('admin')}
              />
              <LoginButton 
                title="معلم الصف" 
                subtitle="تسجيل حضور الطلاب"
                icon="👨‍🏫" 
                color="bg-indigo-600 shadow-indigo-200"
                onClick={() => setView('teacher')}
              />
            </div>
          )}

          {view === 'admin' && (
            <div className="animate-fade-in max-w-sm mx-auto">
              <button onClick={() => { setView('selection'); setError(''); }} className="text-indigo-600 font-black mb-8 hover:underline flex items-center gap-2 text-sm">
                <span>←</span> العودة للرئيسية
              </button>
              <h2 className="text-2xl font-black mb-8 text-slate-800 border-r-4 border-indigo-600 pr-4">دخول الإدارة</h2>
              <form onSubmit={handleAdminLogin} className="space-y-5">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">اسم المستخدم</label>
                  <input 
                    type="text" 
                    placeholder="اكتب اسم المستخدم هنا..." 
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] px-6 py-5 outline-none focus:border-indigo-500 focus:bg-white transition-all font-bold text-slate-900 shadow-sm"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">كلمة المرور</label>
                  <input 
                    type="password" 
                    placeholder="اكتب كلمة المرور هنا..." 
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] px-6 py-5 outline-none focus:border-indigo-500 focus:bg-white transition-all font-bold text-slate-900 shadow-sm"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>
                {error && <p className="text-rose-500 text-xs font-black text-center animate-bounce">{error}</p>}
                <button 
                  type="submit" 
                  className="w-full bg-indigo-600 text-white font-black py-5 rounded-[1.5rem] shadow-2xl shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95 text-lg mt-4"
                >
                  تسجيل الدخول
                </button>
              </form>
            </div>
          )}

          {view === 'teacher' && (
            <div className="animate-fade-in">
              <button onClick={() => setView('selection')} className="text-indigo-600 font-black mb-8 hover:underline flex items-center gap-2 text-sm">
                <span>←</span> العودة للرئيسية
              </button>
              <h2 className="text-2xl font-black mb-8 text-slate-800 border-r-4 border-indigo-600 pr-4">اختر اسم المعلم</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto p-2 custom-scrollbar">
                {teachers.map(t => (
                  <button
                    key={t.id}
                    onClick={() => handleTeacherLogin(t)}
                    className="p-6 bg-slate-50 rounded-[2rem] border-2 border-slate-100 hover:border-indigo-500 hover:bg-white transition-all font-black text-slate-700 text-right group flex items-center justify-between"
                  >
                    <span>{t.name}</span>
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity">✨</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const LoginButton = ({ title, subtitle, icon, color, onClick }: any) => (
  <button 
    onClick={onClick}
    className="group bg-slate-50 p-10 rounded-[3rem] border-2 border-slate-100 hover:border-indigo-500 hover:bg-white transition-all hover:-translate-y-3 shadow-sm hover:shadow-2xl text-center"
  >
    <div className={`w-20 h-20 ${color} rounded-[1.5rem] flex items-center justify-center text-4xl mb-6 shadow-2xl group-hover:rotate-12 transition-all mx-auto`}>
      {icon}
    </div>
    <h3 className="text-2xl font-black text-slate-800 mb-1">{title}</h3>
    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{subtitle}</p>
  </button>
);

export default Auth;
