
import React from 'react';
import { TabType, User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: User;
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentUser, activeTab, setActiveTab, onLogout }) => {
  const tabs: { id: TabType; label: string; icon: string; adminOnly?: boolean }[] = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: '📊', adminOnly: true },
    { id: 'entry', label: 'تسجيل الحضور', icon: '📝' },
    { id: 'records', label: 'التقارير', icon: '📋', adminOnly: true },
    { id: 'analytics', label: 'الإحصائيات', icon: '📈', adminOnly: true },
    { id: 'settings', label: 'الإعدادات', icon: '⚙️', adminOnly: true },
  ];

  const visibleTabs = tabs.filter(t => !t.adminOnly || currentUser.role !== 'teacher');

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gradient-to-r from-indigo-700 via-blue-800 to-indigo-900 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-4">
              <div className="bg-white p-2 rounded-2xl shadow-inner relative group">
                <img src="https://c.top4top.io/p_3688f6pyh1.png" alt="Logo" className="h-12 w-12 object-contain" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full animate-pulse"></span>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-black">منصة أنس بن مالك الذكية</h1>
                <div className="flex items-center gap-2">
                   <p className="text-[10px] text-blue-200 opacity-80 font-bold uppercase tracking-widest">Al Anas Bin Malik Cloud</p>
                   <span className="bg-emerald-500/20 text-emerald-300 text-[8px] px-1.5 py-0.5 rounded-md font-black">ONLINE</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="text-right hidden md:block">
                <p className="text-sm font-black">{currentUser.name}</p>
                <p className="text-[10px] text-blue-300 font-bold uppercase">{currentUser.role === 'super_admin' ? 'مدير النظام' : currentUser.role === 'admin' ? 'إدارة' : 'معلم'}</p>
              </div>
              <button 
                onClick={onLogout}
                className="bg-rose-500/20 hover:bg-rose-600 text-white px-5 py-2 rounded-xl text-xs font-black transition-all border border-rose-400/30"
              >
                خروج
              </button>
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-md border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 overflow-x-auto no-scrollbar">
            <nav className="flex whitespace-nowrap min-w-max">
              {visibleTabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${
                    activeTab === tab.id 
                    ? 'border-white text-white bg-white/10 shadow-[inset_0_-2px_0_white]' 
                    : 'border-transparent text-blue-100 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="text-lg">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {children}
      </main>

      <footer className="bg-white border-t border-slate-100 py-8 text-center text-slate-400">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm">
              <span className="font-bold text-slate-600">منصة أنس بن مالك الذكية</span> &copy; 2025
              <span className="mx-2 opacity-30">|</span>
              <span className="text-[10px] bg-slate-100 px-2 py-1 rounded-md">V2.1.0 Cloud Ready</span>
            </div>
            <div className="flex gap-4 text-[10px] font-black uppercase tracking-widest">
              <span>مديرة المدرسة: هبة قطب</span>
              <span className="text-slate-200">|</span>
              <span>تطوير: م. أحمد رمضان</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
