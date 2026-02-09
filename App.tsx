
import React, { useState, useEffect } from 'react';
import { TabType, User, Student, Teacher, AttendanceRecord, StatusColors } from './types';
import { storage } from './services/storageService';
import Auth from './components/Auth';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import AttendanceEntry from './components/AttendanceEntry';
import Records from './components/Records';
import Analytics from './components/Analytics';
import Settings from './components/Settings';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [statusColors, setStatusColors] = useState<StatusColors>(storage.getColors());

  useEffect(() => {
    setStudents(storage.getStudents());
    setTeachers(storage.getTeachers());
    setClasses(storage.getClasses());
    setRecords(storage.getRecords());
    setUsers(storage.getUsers());
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'teacher') setActiveTab('entry');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('dashboard');
  };

  const addRecord = (newRecords: AttendanceRecord[]) => {
    const updated = [...newRecords, ...records];
    setRecords(updated);
    storage.saveRecords(updated);
  };

  const deleteRecord = (id: string) => {
    if (!confirm('هل تريد حذف هذا السجل نهائياً؟')) return;
    const updated = records.filter(r => r.id !== id);
    setRecords(updated);
    storage.saveRecords(updated);
  };

  const updateStatusColors = (newColors: StatusColors) => {
    setStatusColors(newColors);
    storage.saveColors(newColors);
  };

  if (!currentUser) {
    return <Auth onLogin={handleLogin} teachers={teachers} users={users} />;
  }

  return (
    <Layout 
      currentUser={currentUser} 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      onLogout={handleLogout}
    >
      <div className="animate-fade-in">
        {activeTab === 'dashboard' && (
          <Dashboard records={records} studentsCount={students.length} />
        )}
        
        {activeTab === 'entry' && (
          <AttendanceEntry 
            students={students} 
            teachers={teachers} 
            classes={classes} 
            onSave={addRecord}
            currentUser={currentUser}
            statusColors={statusColors}
          />
        )}

        {activeTab === 'records' && (
          <Records 
            records={records} 
            students={students}
            onDelete={deleteRecord} 
            statusColors={statusColors}
          />
        )}

        {activeTab === 'analytics' && (
          <Analytics records={records} students={students} classes={classes} />
        )}

        {activeTab === 'settings' && (
          <Settings 
            students={students}
            setStudents={(s) => { setStudents(s); storage.saveStudents(s); }}
            teachers={teachers}
            setTeachers={(t) => { setTeachers(t); storage.saveTeachers(t); }}
            classes={classes}
            setClasses={(c) => { setClasses(c); storage.saveClasses(c); }}
            users={users}
            setUsers={(u) => { setUsers(u); storage.saveUsers(u); }}
            statusColors={statusColors}
            setStatusColors={updateStatusColors}
            onReset={storage.clearAll}
            currentUser={currentUser}
            records={records}
          />
        )}
      </div>
    </Layout>
  );
};

export default App;
