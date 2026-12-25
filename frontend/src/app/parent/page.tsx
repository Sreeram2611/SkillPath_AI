'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Compass, 
  User, 
  Award, 
  MapPin, 
  CheckCircle, 
  FileDown, 
  Clock, 
  TrendingUp, 
  Layers, 
  Loader2, 
  LogOut,
  Sun,
  Moon
} from 'lucide-react';
import { parentAPI, authAPI, studentAPI, getUser, getToken } from '@/lib/api';

export default function ParentDashboard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [childProgress, setChildProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [downloadingReport, setDownloadingReport] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    setMounted(true);
    const storedUser = getUser();
    if (!storedUser || storedUser.role !== 'PARENT') {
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
      const progressRes = await parentAPI.getChildProgress();
      setChildProgress(progressRes);
    } catch (err) {
      console.error("Parent dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authAPI.logout();
    router.push('/');
  };

  const handleDownloadChildReport = async () => {
    if (!child?.id) return;
    setDownloadingReport(true);
    try {
      await studentAPI.downloadReportFile(child.id, `SkillPath_Report_${child.name?.replace(/\s+/g, '_') || 'Student'}.pdf`);
    } catch {
      window.open(studentAPI.downloadReportUrl(child.id), '_blank');
    } finally {
      setDownloadingReport(false);
    }
  };

  if (!mounted || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-radial-gradient-dark">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const child = childProgress?.child;
  const skills = childProgress?.skills || [];
  const careers = childProgress?.careers || [];
  const roadmap = childProgress?.roadmap;
  const achievements = childProgress?.achievements || [];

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
            <span className="text-slate-500 text-sm">Retrieving your child's progress profile...</span>
          </div>
        ) : !child ? (
          <div className="lg:col-span-12 py-16 text-center glass dark:glass rounded-3xl">
            <User className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <h3 className="text-xl font-extrabold">No Linked Child Profile</h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto mt-2 leading-relaxed">
              To monitor progress, ask your child to register using a STUDENT account and enter your parent email (<b>{user.email}</b>) in their registration fields.
            </p>
          </div>
        ) : (
          <>
            {/* Left Column - Child info & Skills (5 cols) */}
            <div className="lg:col-span-5 space-y-8">
              
              {/* Child Info Card */}
              <div className="glass dark:glass p-6 rounded-3xl relative overflow-hidden">
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Monitored Student</span>
                <h2 className="text-2xl font-black mt-1">{child.name}</h2>
                <p className="text-slate-500 text-xs mt-0.5">{child.email}</p>

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-center">
                    <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Level</span>
                    <span className="text-2xl font-black block text-primary-light mt-0.5">{child.level}</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-center">
                    <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">XP Earned</span>
                    <span className="text-2xl font-black block text-secondary-light mt-0.5">{child.xp}</span>
                  </div>
                </div>
              </div>

              {/* Child Skills List */}
              <div className="glass dark:glass p-6 rounded-3xl">
                <h3 className="text-sm font-bold mb-6 uppercase tracking-wider text-slate-500">Evaluated Skill Matrix</h3>
                <div className="space-y-4">
                  {skills.map((skill: any) => (
                    <div key={skill.id} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>{skill.name}</span>
                        <span className="text-primary-light font-bold">{skill.score}/100</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${skill.score}%` }} />
                      </div>
                    </div>
                  ))}
                  {skills.length === 0 && (
                    <div className="py-4 text-center text-xs text-slate-500 italic">No skills evaluated yet. Child must take the assessment.</div>
                  )}
                </div>
              </div>

              {/* Child Badges */}
              <div className="glass dark:glass p-6 rounded-3xl">
                <h3 className="text-sm font-bold mb-4 uppercase tracking-wider text-slate-500">Unlocked Badges</h3>
                <div className="grid grid-cols-4 gap-3 text-center">
                  {achievements.map((ach: any) => (
                    <div key={ach.id} className="p-2.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary-light flex items-center justify-center text-base mb-1 shadow">
                        {ach.badgeIcon === 'compass' && '🧭'}
                        {ach.badgeIcon === 'award' && '🏆'}
                        {ach.badgeIcon === 'zap' && '⚡'}
                        {ach.badgeIcon === 'briefcase' && '💼'}
                      </div>
                      <span className="text-[9px] font-bold block truncate w-full">{ach.title}</span>
                    </div>
                  ))}
                  {achievements.length === 0 && (
                    <div className="col-span-4 py-4 text-center text-xs text-slate-500 italic">No badges earned yet.</div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Recommendations & Roadmap (7 cols) */}
            <div className="lg:col-span-7 space-y-8">
              
              {/* Career Matches */}
              {careers.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold flex items-center space-x-2">
                      <Award className="w-5 h-5 text-primary-light" />
                      <span>Career Path Fit</span>
                    </h3>

                    {/* Report Download */}
                    <button 
                      onClick={handleDownloadChildReport}
                      disabled={downloadingReport}
                      className="px-4 py-2 text-xs font-bold bg-white/5 border border-black/10 dark:border-white/10 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 transition-colors flex items-center space-x-2 active:scale-95 disabled:opacity-50"
                      title="Download verified child career report"
                    >
                      {downloadingReport ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <FileDown className="w-4 h-4" />}
                      <span>{downloadingReport ? 'Generating PDF...' : 'Download Career Report'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                    {careers.map((rec: any) => (
                      <div key={rec.id} className="p-6 rounded-3xl glass dark:glass border">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Top Recommendation</span>
                            <h4 className="text-xl font-black mt-0.5">{rec.careerName}</h4>
                          </div>
                          <div className="px-3 py-1.5 rounded-xl bg-accent/10 border border-accent/20 text-accent-light font-black text-sm text-glow-emerald">
                            {rec.matchPercentage}% Match
                          </div>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-xs mt-3 leading-relaxed">{rec.reason}</p>

                        <div className="grid grid-cols-3 gap-4 mt-6 text-xs border-t border-black/5 dark:border-white/5 pt-4">
                          <div>
                            <span className="text-slate-500 block font-semibold">Demand</span>
                            <span className="font-bold text-primary-light mt-0.5 flex items-center space-x-1">
                              <TrendingUp className="w-3.5 h-3.5" />
                              <span>{rec.futureDemand}</span>
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block font-semibold">Average Salary</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300 mt-0.5">{rec.salaryRange}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block font-semibold">Path</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300 mt-0.5 truncate block" title={rec.educationPath}>{rec.educationPath}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Child Learning Roadmap Node */}
              {roadmap && (
                <div className="glass dark:glass p-6 rounded-3xl">
                  <h3 className="text-lg font-bold mb-6 flex items-center space-x-2">
                    <Layers className="w-5 h-5 text-secondary" />
                    <span>Roadmap Progress: {roadmap.title}</span>
                  </h3>

                  <div className="space-y-6 relative border-l border-black/10 dark:border-white/10 ml-4 pl-6">
                    {(roadmap.milestones as any[]).map((milestone: any, mIdx: number) => (
                      <div key={mIdx} className="relative">
                        <div className="absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full bg-primary border-4 border-slate-900 flex items-center justify-center z-10" />

                        <h4 className="font-extrabold text-sm text-primary-light mb-3">{milestone.phase}</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {milestone.items.map((item: any) => (
                            <div
                              key={item.id}
                              className={`p-3.5 rounded-2xl border text-left flex items-start space-x-3 ${
                                item.completed 
                                  ? 'border-accent bg-accent/5' 
                                  : 'border-black/10 dark:border-white/10'
                              }`}
                            >
                              <CheckCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${item.completed ? 'text-accent-light' : 'text-slate-500'}`} />
                              <span className={`text-xs font-semibold ${item.completed ? 'line-through text-slate-500' : 'text-slate-700 dark:text-slate-300'}`}>
                                {item.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-black/10 dark:border-white/10 text-center text-xs text-slate-500">
        <span>SkillPath AI Parent Portal © 2026. All rights reserved.</span>
      </footer>
    </div>
  );
}
