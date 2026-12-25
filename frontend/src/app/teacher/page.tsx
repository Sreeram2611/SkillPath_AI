'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Compass, 
  Users, 
  Award, 
  FileDown, 
  BarChart as BarChartIcon, 
  Search, 
  Loader2, 
  LogOut,
  Sun,
  Moon
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { teacherAPI, authAPI, getUser } from '@/lib/api';

export default function TeacherDashboard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadingStudentId, setDownloadingStudentId] = useState<string | null>(null);
  const [downloadingClassReport, setDownloadingClassReport] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    setMounted(true);
    const storedUser = getUser();
    if (!storedUser || storedUser.role !== 'TEACHER') {
      router.push('/auth/login');
      return;
    }
    setUser(storedUser);

    fetchData();
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const studentsRes = await teacherAPI.getStudents();
      setStudents(studentsRes);

      const analyticsRes = await teacherAPI.getAnalytics();
      setAnalytics(analyticsRes);
    } catch (err) {
      console.error("Teacher dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authAPI.logout();
    router.push('/');
  };

  const handleDownloadStudentReport = async (studentId: string, studentName: string) => {
    setDownloadingStudentId(studentId);
    try {
      await teacherAPI.downloadStudentReportFile(studentId, studentName);
    } catch {
      window.open(teacherAPI.downloadStudentReportUrl(studentId), '_blank');
    } finally {
      setDownloadingStudentId(null);
    }
  };

  const handleDownloadClassReport = () => {
    setDownloadingClassReport(true);
    const csvContent = 'data:text/csv;charset=utf-8,' + [
      ['Student Name', 'Email', 'Level', 'XP', 'Top Career Match'].join(','),
      ...students.map(s => `"${s.name}","${s.email}",${s.level},${s.xp},"${s.topCareerMatch}"`)
    ].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Classroom_Cohort_Report_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setDownloadingClassReport(false), 800);
  };

  if (!mounted || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-radial-gradient-dark">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  // Format Average Skills for Recharts Bar
  const barData = analytics && analytics.averageSkills
    ? Object.entries(analytics.averageSkills).map(([skill, score]) => ({
        name: skill,
        score: score
      }))
    : [];

  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative min-h-screen flex flex-col justify-between">
      {/* Background blobs */}
      <div className="absolute top-[5%] left-[5%] w-[450px] h-[450px] bg-primary/10 rounded-full blur-[100px] -z-10" />
      <div className="absolute bottom-[10%] right-[5%] w-[500px] h-[500px] bg-secondary/8 rounded-full blur-[100px] -z-10" />

      {/* Header */}
      <header className="sticky top-0 z-40 w-full glass dark:glass border-b border-black/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white">
              <Compass className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-light to-secondary-light dark:from-white">
              SkillPath AI
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <button onClick={toggleTheme} className="p-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
              {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>
            <div className="text-right hidden sm:block">
              <span className="text-sm font-bold block">{user.name}</span>
              <span className="text-xs text-primary-light font-bold uppercase tracking-wider">{user.role} Dashboard</span>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2.5 rounded-xl border border-red-500/20 hover:bg-red-500/10 text-red-400 transition-all active:scale-95"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl w-full mx-auto px-6 py-10 flex-grow grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {loading ? (
          <div className="lg:col-span-12 py-20 text-center flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <span className="text-slate-500 text-sm">Loading classroom roster...</span>
          </div>
        ) : (
          <>
            {/* Left Column - Stats & Averages (4 cols) */}
            <div className="lg:col-span-4 space-y-8">
              
              {/* Classroom Overview */}
              <div className="glass dark:glass p-6 rounded-3xl">
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Classroom Summary</span>
                <h2 className="text-2xl font-black mt-1">Dr. Taylor's Class</h2>
                <p className="text-slate-500 text-xs mt-0.5">Academic Cohort 2026</p>

                <div className="grid grid-cols-1 gap-4 mt-6">
                  <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-center flex items-center justify-between">
                    <div className="text-left">
                      <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Linked Students</span>
                      <span className="text-2xl font-black block text-primary-light mt-0.5">{analytics?.totalStudents || 0}</span>
                    </div>
                    <Users className="w-8 h-8 text-primary-light/55" />
                  </div>

                  <button
                    onClick={handleDownloadClassReport}
                    disabled={downloadingClassReport}
                    className="w-full py-2.5 px-4 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 transition-all text-xs font-bold flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-50"
                  >
                    <FileDown className="w-3.5 h-3.5 text-primary-light" />
                    <span>{downloadingClassReport ? 'Exporting Roster...' : 'Export Cohort Report (CSV)'}</span>
                  </button>
                </div>
              </div>

              {/* Class Skill Metrics */}
              <div className="glass dark:glass p-6 rounded-3xl">
                <h3 className="text-sm font-bold mb-4 uppercase tracking-wider text-slate-500 flex items-center space-x-2">
                  <BarChartIcon className="w-4 h-4 text-secondary" />
                  <span>Class Skill Averages</span>
                </h3>

                {barData.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500 italic">No aggregated skill metrics found.</div>
                ) : (
                  <div className="w-full h-[220px] text-xs">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barData}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
                        <XAxis dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 9 }} />
                        <YAxis tick={{ fill: '#9CA3AF', fontSize: 9 }} domain={[0, 100]} />
                        <Tooltip contentStyle={{ background: '#1F2937', borderColor: '#374151', borderRadius: '8px', fontSize: '11px', color: '#FFF' }} />
                        <Bar dataKey="score" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Student list (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h3 className="text-xl font-bold flex items-center space-x-2">
                  <Users className="w-5 h-5 text-primary-light" />
                  <span>Students List</span>
                </h3>

                {/* Search bar */}
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Search by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:border-primary focus:outline-none text-xs"
                  />
                </div>
              </div>

              {/* Roster list */}
              <div className="space-y-4">
                {filteredStudents.map((student) => (
                  <div key={student.id} className="p-6 rounded-3xl glass dark:glass border hover:border-primary/20 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-extrabold text-base">{student.name}</h4>
                        <span className="px-2 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-primary-light font-bold text-[10px]">Lvl {student.level}</span>
                      </div>
                      <span className="text-slate-500 text-xs">{student.email}</span>
                      
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {student.skills && student.skills.slice(0, 3).map((s: any) => (
                          <span key={s.id} className="px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/5 text-[9px] font-bold text-slate-500">
                            {s.name}: {s.score}%
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 border-black/5 dark:border-white/5 pt-4 sm:pt-0">
                      <div className="text-left sm:text-right">
                        <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Top Match</span>
                        <span className="font-bold text-xs block mt-0.5 text-primary-light">{student.topCareerMatch}</span>
                      </div>

                      {student.topCareerMatch !== 'Not assessed yet' && (
                        <button 
                          onClick={() => handleDownloadStudentReport(student.id, student.name)}
                          disabled={downloadingStudentId === student.id}
                          className="p-3 rounded-xl bg-white/5 border border-black/10 dark:border-white/10 hover:bg-black/10 dark:hover:bg-white/10 text-slate-500 hover:text-primary-light active:scale-95 transition-all disabled:opacity-50"
                          title="Download Student PDF Report"
                        >
                          {downloadingStudentId === student.id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-primary" />
                          ) : (
                            <FileDown className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {filteredStudents.length === 0 && (
                  <div className="py-12 text-center text-sm text-slate-500 italic glass dark:glass rounded-3xl">
                    No matching students found in your classroom.
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-black/10 dark:border-white/10 text-center text-xs text-slate-500">
        <span>SkillPath AI Teacher Portal © 2026. All rights reserved.</span>
      </footer>
    </div>
  );
}
