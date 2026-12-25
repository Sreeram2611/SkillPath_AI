'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Compass, 
  Users, 
  ShieldCheck, 
  Search, 
  UserCog, 
  Loader2, 
  LogOut,
  Sun,
  Moon,
  FileDown
} from 'lucide-react';
import { adminAPI, authAPI, getUser } from '@/lib/api';

export default function AdminDashboard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleMessage, setRoleMessage] = useState('');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    setMounted(true);
    const storedUser = getUser();
    if (!storedUser || storedUser.role !== 'ADMIN') {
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
      const usersRes = await adminAPI.getUsers();
      setUsers(usersRes);

      const analyticsRes = await adminAPI.getAnalytics();
      setAnalytics(analyticsRes);
    } catch (err) {
      console.error("Admin dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await adminAPI.updateUserRole(userId, newRole);
      setRoleMessage('User role updated successfully!');
      fetchData(); // Refresh table
      setTimeout(() => setRoleMessage(''), 3000);
    } catch (err: any) {
      setRoleMessage('Role update failed: ' + err.message);
    }
  };

  const handleLogout = () => {
    authAPI.logout();
    router.push('/');
  };

  const handleExportUsersCSV = () => {
    const csvContent = 'data:text/csv;charset=utf-8,' + [
      ['Name', 'Email', 'Role', 'Level', 'XP'].join(','),
      ...users.map(u => `"${u.name}","${u.email}","${u.role}",${u.level || 1},${u.xp || 0}`)
    ].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SkillPath_Users_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!mounted || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-radial-gradient-dark">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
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
            <span className="text-slate-500 text-sm">Accessing admin database statistics...</span>
          </div>
        ) : (
          <>
            {/* Top row: Platform Stats Cards (Full Span) */}
            <div className="lg:col-span-12 grid grid-cols-1 sm:grid-cols-4 gap-6">
              {[
                { title: 'Total Registered Users', value: analytics?.usersCount?.total || 0, icon: <Users className="w-5 h-5 text-primary-light" /> },
                { title: 'Students', value: analytics?.usersCount?.student || 0, icon: <UserCog className="w-5 h-5 text-secondary-light" /> },
                { title: 'Teachers', value: analytics?.usersCount?.teacher || 0, icon: <UserCog className="w-5 h-5 text-accent-light" /> },
                { title: 'Completed Assessments', value: analytics?.totalAssessments || 0, icon: <ShieldCheck className="w-5 h-5 text-purple-400" /> }
              ].map((card, cIdx) => (
                <div key={cIdx} className="p-6 rounded-3xl glass dark:glass border flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{card.title}</span>
                    <span className="text-3xl font-black block mt-1">{card.value}</span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center">
                    {card.icon}
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Row - Users List & Management (Full Span) */}
            <div className="lg:col-span-12 space-y-6 mt-4">
              {roleMessage && (
                <div className="p-4 rounded-xl border border-primary/20 bg-primary/10 text-primary-light text-xs font-semibold text-center">
                  {roleMessage}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h3 className="text-xl font-bold flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-primary-light" />
                  <span>Account Management Control</span>
                </h3>

                <div className="flex items-center space-x-3 w-full sm:w-auto">
                  {/* Search query */}
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      placeholder="Search name or email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:border-primary focus:outline-none text-xs"
                    />
                  </div>

                  <button
                    onClick={handleExportUsersCSV}
                    className="px-4 py-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 transition-all text-xs font-bold flex items-center space-x-2 active:scale-95 flex-shrink-0"
                    title="Export all registered users to CSV"
                  >
                    <FileDown className="w-3.5 h-3.5 text-primary-light" />
                    <span className="hidden sm:inline">Export CSV</span>
                  </button>

                  <a
                    href="/docs/SkillPath_AI_Documentation.pdf"
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-primary text-white hover:bg-primary-dark transition-all text-xs font-bold flex items-center space-x-2 active:scale-95 flex-shrink-0 shadow-md hover:shadow-primary/25"
                    title="Download complete technical architecture and platform documentation PDF"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Platform Blueprint (PDF)</span>
                  </a>
                </div>
              </div>

              {/* Users list table */}
              <div className="rounded-3xl glass dark:glass border overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/20 text-slate-500 uppercase tracking-wider font-semibold">
                        <th className="p-4">Name</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Role</th>
                        <th className="p-4">XP Level</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="border-b border-black/5 dark:border-white/5 hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                          <td className="p-4 font-bold">{u.name}</td>
                          <td className="p-4 text-slate-500">{u.email}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              u.role === 'ADMIN' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                              u.role === 'TEACHER' ? 'bg-accent/10 text-accent-light border border-accent/20' :
                              u.role === 'PARENT' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                              'bg-primary/10 text-primary-light border border-primary/20'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="p-4">Lvl {u.level || 1} ({u.xp || 0} XP)</td>
                          <td className="p-4 text-right">
                            {u.id !== user.id && (
                              <select
                                value={u.role}
                                onChange={(e) => handleRoleChange(u.id, e.target.value)}
                                className="bg-transparent border border-black/10 dark:border-white/10 rounded-lg p-1 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-primary font-semibold text-[10px] cursor-pointer"
                              >
                                <option value="STUDENT">Student</option>
                                <option value="TEACHER">Teacher</option>
                                <option value="PARENT">Parent</option>
                                <option value="ADMIN">Admin</option>
                              </select>
                            )}
                          </td>
                        </tr>
                      ))}
                      {filteredUsers.length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-slate-500 italic">No users found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-black/10 dark:border-white/10 text-center text-xs text-slate-500">
        <span>SkillPath AI Admin Console © 2026. All rights reserved.</span>
      </footer>
    </div>
  );
}
