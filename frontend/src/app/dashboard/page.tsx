'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  Award,
  Zap,
  CheckCircle,
  FileDown,
  Briefcase,
  Layers,
  ArrowRight,
  Send,
  MessageSquare,
  Sparkles,
  RefreshCw,
  LogOut,
  ChevronRight,
  TrendingUp,
  MapPin,
  Clock,
  LogOut as LogOutIcon,
  Sun,
  Moon,
  Loader2,
  X,
  Copy,
  Check,
  GraduationCap,
  ExternalLink
} from 'lucide-react';
import SkillRadarChart from '@/components/charts/SkillRadarChart';
import { studentAPI, aiAPI, authAPI, getUser, removeToken } from '@/lib/api';

export default function StudentDashboard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUserState] = useState<any>(null);
  const [skills, setSkills] = useState<any[]>([]);
  const [careers, setCareers] = useState<any[]>([]);
  const [roadmap, setRoadmap] = useState<any>(null);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [latestAssessment, setLatestAssessment] = useState<any>(null);

  // Skill Gap State
  const [selectedCareerGap, setSelectedCareerGap] = useState<string | null>(null);
  const [skillGapAnalysis, setSkillGapAnalysis] = useState<any[]>([]);
  const [gapLoading, setGapLoading] = useState(false);
  const [downloadingReport, setDownloadingReport] = useState(false);
  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);
  const [placementsModalOpen, setPlacementsModalOpen] = useState(false);
  const [copiedPortfolio, setCopiedPortfolio] = useState(false);
  const [appliedPlacements, setAppliedPlacements] = useState<Record<string, boolean>>({});

  // Chatbot State
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<any[]>([
    { sender: 'ai', text: 'Hi! I am your SkillPath AI Mentor. Ask me anything about career options, roadmaps, or learning resources!' }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Theme support
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    setMounted(true);
    const storedUser = getUser();
    if (!storedUser) {
      router.push('/auth/login');
      return;
    }
    setUserState(storedUser);

    // Initial Fetch calls
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (chatOpen && chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, chatOpen]);

  // Sync theme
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

  const fetchDashboardData = async () => {
    try {
      const profileRes = await studentAPI.getProfile().catch(() => null);
      if (profileRes) {
        setUserState(profileRes);
      }
      
      const skillsRes = await studentAPI.getSkills().catch(() => []);
      setSkills(skillsRes);

      const careersRes = await studentAPI.getCareers().catch(() => []);
      setCareers(careersRes);

      const roadmapRes = await studentAPI.getRoadmap().catch(() => null);
      setRoadmap(roadmapRes);

      const achievementsRes = await studentAPI.getAchievements().catch(() => []);
      setAchievements(achievementsRes);

      const latestAssessRes = await studentAPI.getLatestAssessment().catch(() => null);
      if (latestAssessRes && latestAssessRes.evaluated) {
        setLatestAssessment(latestAssessRes);
      }
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    }
  };

  const handleLogout = () => {
    authAPI.logout();
    router.push('/');
  };

  // Toggle checklist milestone node
  const handleToggleRoadmapItem = async (itemId: string, currentStatus: boolean) => {
    try {
      const updated = await studentAPI.updateRoadmapNode(itemId, !currentStatus);
      setRoadmap(updated);
      // Give 20 XP for every task completed
      if (!currentStatus) {
        fetchDashboardData(); // Refreshes profile score/level!
      }
    } catch (err) {
      console.error("Roadmap toggle error:", err);
    }
  };

  // Run Skill Gap comparison
  const fetchSkillGap = async (careerName: string) => {
    setSelectedCareerGap(careerName);
    setGapLoading(true);
    try {
      const res = await aiAPI.analyzeSkillGap(careerName);
      setSkillGapAnalysis(res);
    } catch (err) {
      console.error("Skill Gap error:", err);
    } finally {
      setGapLoading(false);
    }
  };

  // Send message to AI chatbot
  const handleSendChat = async (text: string) => {
    const messageToSend = text || chatInput;
    if (!messageToSend.trim()) return;

    setChatHistory(prev => [...prev, { sender: 'user', text: messageToSend }]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await aiAPI.sendMessage(messageToSend);
      setChatHistory(prev => [...prev, { sender: 'ai', text: res.response }]);
    } catch (err: any) {
      setChatHistory(prev => [...prev, { sender: 'ai', text: 'Sorry, I encountered an issue. Please try again.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleDownloadReport = async () => {
    setDownloadingReport(true);
    try {
      await studentAPI.downloadReportFile(undefined, `SkillPath_Report_${user?.name?.replace(/\s+/g, '_') || 'Student'}.pdf`);
    } catch {
      // Fallback: trigger direct link navigation
      window.open(studentAPI.downloadReportUrl(), '_blank');
    } finally {
      setDownloadingReport(false);
    }
  };

  const handleCopyPortfolio = () => {
    const topCareerName = careers[0]?.careerName || "Technology Specialist";
    const strengthsList = normalizedSkills.filter(s => s.score >= 70).map(s => `- **${s.name}**: ${s.score}%`).join('\n');
    const md = `# ${user.name} - ${topCareerName} Candidate Portfolio
Level ${user.level} (${user.xp} XP) | Verified by SkillPath AI

## Objective
${careers[0]?.reason || "Driven student preparing for next-generation technology roles."}

## Evaluated Strengths
${strengthsList || '- Evaluated foundational skills in Coding and Problem Solving.'}

## Target Career Trajectory
- Primary Match: ${topCareerName} (${careers[0]?.matchPercentage || 95}% Fit)
- Industry Outlook: ${careers[0]?.futureDemand || 'High Market Demand'}
- Target Salary Range: ${careers[0]?.salaryRange || '$95,000 - $145,000'}
- Recommended Education: ${careers[0]?.educationPath || 'Computer Science, Mathematics or Data Science'}
`;
    navigator.clipboard.writeText(md);
    setCopiedPortfolio(true);
    setTimeout(() => setCopiedPortfolio(false), 2500);
  };

  const handleApplyPlacement = (id: string) => {
    setAppliedPlacements(prev => ({ ...prev, [id]: true }));
  };

  if (!mounted || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-radial-gradient-dark">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  // Normalize skills for radar visualization (scaling 1-10 slider inputs up to 100)
  const normalizedSkills = skills.map(s => {
    const raw = Number(s.score) || 0;
    const score = raw > 0 && raw <= 10 ? Math.min(100, Math.round(raw * 10)) : Math.min(100, Math.round(raw));
    return {
      ...s,
      score,
    };
  });

  // Prioritize canonical 6 competencies for display
  const CANONICAL_NAMES = ['Analytical', 'Technical', 'Creative', 'Communication', 'Leadership', 'Research'];
  const canonicalSkills = normalizedSkills.filter(s => CANONICAL_NAMES.includes(s.name));
  const activeSkillsList = canonicalSkills.length > 0 ? canonicalSkills : normalizedSkills;

  // Identify strengths & weaknesses based on normalized score thresholds
  const strengths = activeSkillsList.filter(s => s.score >= 75);
  const areasToImprove = activeSkillsList.filter(s => s.score < 75);

  // Pre-configured Chat Quick prompts
  const quickPrompts = [
    "Which career fits my profile best?",
    "What core coding skills should I learn?",
    "Suggest project ideas for an AI Engineer."
  ];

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
              <span className="text-xs text-primary-light font-bold uppercase tracking-wider">{user.role}</span>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2.5 rounded-xl border border-red-500/20 hover:bg-red-500/10 text-red-400 transition-all active:scale-95"
              title="Logout"
            >
              <LogOutIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Workspace */}
      <main className="max-w-7xl w-full mx-auto px-6 py-10 flex-grow grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column - User Stats & Charts (5 cols) */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* User Progress Panel */}
          <div className="glass dark:glass p-6 rounded-3xl relative overflow-hidden">
            <div className="absolute top-4 right-4 flex space-x-2">
              <div className="px-2.5 py-1 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 font-bold text-xs flex items-center space-x-1">
                <Zap className="w-3.5 h-3.5" />
                <span>{user.streakCount || 0} Streak</span>
              </div>
            </div>
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Student Profile</span>
            <h2 className="text-2xl font-black mt-1">{user.name}</h2>
            <p className="text-slate-500 text-xs mt-0.5">{user.email}</p>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-center">
                <span className="text-slate-500 text-xs uppercase font-bold tracking-wider">Level</span>
                <span className="text-3xl font-black block text-primary-light mt-1">{user.level || 1}</span>
              </div>
              <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-center">
                <span className="text-slate-500 text-xs uppercase font-bold tracking-wider">XP Points</span>
                <span className="text-3xl font-black block text-secondary-light mt-1">{user.xp || 0}</span>
              </div>
            </div>

            {/* Level XP Bar progress */}
            <div className="mt-6 space-y-1">
              <div className="flex justify-between text-xs font-semibold text-slate-500">
                <span>XP Progress</span>
                <span>{user.xp % 500} / 500 XP</span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-secondary"
                  style={{ width: `${((user.xp % 500) / 500) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Verified Assessment Grade Banner */}
          {latestAssessment?.evaluation && (
            <div className="glass dark:glass p-5 rounded-3xl border border-primary/20 bg-primary/[0.04] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-2xl bg-primary/20 text-primary-light flex items-center justify-center font-black text-base border border-primary/30">
                    {latestAssessment.evaluation.grade}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Verified Knowledge Assessment
                    </span>
                    <span className="text-base font-extrabold text-primary-light">
                      Grade {latestAssessment.evaluation.grade} ({latestAssessment.evaluation.overallPercentage}%)
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-emerald-400 block">
                    {latestAssessment.evaluation.performance}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {latestAssessment.evaluation.totalMarksEarned} / {latestAssessment.evaluation.totalMarksAvailable} Marks
                  </span>
                </div>
              </div>
              <div className="text-xs text-slate-400 flex items-center justify-between pt-2 border-t border-black/5 dark:border-white/5">
                <span>Strongest Domain: <strong className="text-slate-200">{latestAssessment.evaluation.strongestCompetency}</strong></span>
                <Link href="/assessment" className="text-primary-light hover:underline font-bold flex items-center space-x-1">
                  <span>Retake</span>
                  <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          )}

          {/* Skill Radar Chart */}
          <div className="glass dark:glass p-6 rounded-3xl">
            <h3 className="text-lg font-bold mb-3 flex items-center justify-between">
              <span>Evaluated Skill Index</span>
              {normalizedSkills.length > 0 && (
                <span className="text-[11px] font-semibold text-primary-light">
                  {normalizedSkills.length} Dimensions
                </span>
              )}
            </h3>
            
            <SkillRadarChart skills={normalizedSkills} />

            {/* Strengths / Improvements */}
            {normalizedSkills.length > 0 && (
              <div className="grid grid-cols-2 gap-4 mt-5 border-t border-black/10 dark:border-white/10 pt-4 text-xs">
                <div>
                  <span className="text-accent-light font-bold block mb-2">🚀 Strengths</span>
                  <ul className="space-y-1.5 text-slate-500">
                    {strengths.slice(0, 3).map((s: any) => (
                      <li key={s.id || s.name} className="truncate">• {s.name} ({s.score}%)</li>
                    ))}
                    {strengths.length === 0 && <li className="italic text-slate-400">None verified yet</li>}
                  </ul>
                </div>
                <div>
                  <span className="text-orange-400 font-bold block mb-2">⚡ Areas to Improve</span>
                  <ul className="space-y-1.5 text-slate-500">
                    {areasToImprove.slice(0, 3).map((s: any) => (
                      <li key={s.id || s.name} className="truncate">• {s.name} ({s.score}%)</li>
                    ))}
                    {areasToImprove.length === 0 && <li className="italic text-slate-400">All skills verified!</li>}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Badges and Achievements */}
          <div className="glass dark:glass p-6 rounded-3xl">
            <h3 className="text-lg font-bold mb-4">Earned Achievements</h3>
            <div className="grid grid-cols-4 gap-3 text-center">
              {achievements.map((ach) => (
                <div key={ach.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 flex flex-col items-center group relative cursor-help">
                  <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 text-primary-light flex items-center justify-center text-lg mb-2 shadow group-hover:scale-105 transition-transform">
                    {ach.badgeIcon === 'compass' && '🧭'}
                    {ach.badgeIcon === 'award' && '🏆'}
                    {ach.badgeIcon === 'zap' && '⚡'}
                    {ach.badgeIcon === 'briefcase' && '💼'}
                  </div>
                  <span className="text-[10px] font-bold block truncate w-full">{ach.title}</span>
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 hidden group-hover:block w-40 p-2 text-left rounded-lg bg-slate-900 text-white text-[10px] leading-relaxed shadow-xl border border-white/10 z-20">
                    {ach.description}
                  </div>
                </div>
              ))}
              {achievements.length === 0 && (
                <div className="col-span-4 py-4 text-center text-xs text-slate-500 italic">No achievements unlocked yet. Take the assessment to start!</div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Recommendations, Roadmap & Action points (7 cols) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Assessment Trigger banner */}
          {skills.length === 0 && (
            <div className="rounded-3xl p-8 bg-gradient-to-tr from-primary to-secondary text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-white/5 rounded-full blur-2xl" />
              <h3 className="text-2xl font-black max-w-lg leading-tight">Start Your AI Career Journey</h3>
              <p className="text-white/80 text-sm mt-2 max-w-sm">Take our 10-minute interests and skills assessment to reveal recommendations, roadmaps, and certifications.</p>
              <Link 
                href="/assessment" 
                className="inline-flex items-center space-x-2 px-6 py-3 bg-white text-primary hover:shadow-lg font-bold rounded-xl mt-6 active:scale-95 transition-all"
              >
                <span>Begin Assessment</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {/* AI Career Recommendations */}
          {careers.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-primary-light text-glow" />
                  <span>AI Career Matches</span>
                </h3>

                <div className="flex space-x-2">
                  <Link 
                    href="/assessment"
                    className="px-4 py-2 text-xs font-bold bg-primary hover:bg-primary-dark text-white rounded-xl transition-colors flex items-center space-x-1.5 active:scale-95"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Retake Assessment</span>
                  </Link>
                  <button 
                    onClick={handleDownloadReport}
                    disabled={downloadingReport}
                    className="px-4 py-2 text-xs font-bold bg-white/5 border border-black/10 dark:border-white/10 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 transition-colors flex items-center space-x-2 active:scale-95 disabled:opacity-50"
                    title="Download comprehensive PDF career report"
                  >
                    {downloadingReport ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <FileDown className="w-4 h-4" />}
                    <span>{downloadingReport ? 'Generating PDF...' : 'Download PDF Report'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {careers.map((rec) => (
                  <div key={rec.id} className="p-6 rounded-3xl glass dark:glass border hover:border-primary/30 transition-all flex flex-col justify-between">
                    <div>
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

                      <div className="grid grid-cols-3 gap-4 mt-6 text-xs border-y border-black/5 dark:border-white/5 py-4">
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

                    <div className="mt-6 flex justify-between items-center">
                      <div className="flex flex-wrap gap-1.5 max-w-md">
                        {(Array.isArray(rec.requiredSkills) ? rec.requiredSkills : JSON.parse(rec.requiredSkills || '[]')).map((skill: string, sIdx: number) => (
                          <span key={sIdx} className="px-2 py-1 bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-lg text-[10px] font-bold text-slate-500">{skill}</span>
                        ))}
                      </div>

                      <button 
                        onClick={() => fetchSkillGap(rec.careerName)}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-primary hover:shadow-lg hover:shadow-primary/20 text-white transition-all flex items-center space-x-1 flex-shrink-0 active:scale-95"
                      >
                        <span>Analyze Gap</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skill Gap Analysis Overlay Modal */}
          <AnimatePresence>
            {selectedCareerGap && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
              >
                <motion.div 
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.95 }}
                  className="w-full max-w-2xl p-8 rounded-3xl glass dark:glass max-h-[90vh] overflow-y-auto"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <span className="text-xs text-primary-light font-bold uppercase tracking-wider">AI Skill Gap Analysis</span>
                      <h3 className="text-2xl font-black mt-0.5">{selectedCareerGap} vs. Your Profile</h3>
                    </div>
                    <button 
                      onClick={() => setSelectedCareerGap(null)}
                      className="p-2 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold"
                    >
                      Close
                    </button>
                  </div>

                  {gapLoading ? (
                    <div className="py-12 text-center flex flex-col items-center justify-center space-y-4">
                      <Loader2 className="w-8 h-8 text-primary animate-spin" />
                      <span className="text-slate-500 text-sm font-semibold">Running comparison benchmarks...</span>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <p className="text-xs text-slate-500 leading-relaxed">
                        We compare your current skill ratings to the target benchmark (85/100) needed to secure entry-level internships in this field.
                      </p>

                      <div className="space-y-4">
                        {skillGapAnalysis.map((item, idx) => (
                          <div key={idx} className="space-y-1.5 p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                            <div className="flex justify-between text-xs font-bold">
                              <span>{item.skillName}</span>
                              <span className={item.gap > 0 ? 'text-orange-400' : 'text-accent-light'}>
                                {item.gap > 0 ? `Gap: -${item.gap}%` : 'Benchmark Met!'}
                              </span>
                            </div>
                            <div className="relative h-2.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                              {/* Current Score */}
                              <div 
                                className={`absolute left-0 h-full rounded-full ${item.gap > 0 ? 'bg-orange-500' : 'bg-accent'}`}
                                style={{ width: `${item.currentScore}%`, zIndex: 2 }}
                              />
                              {/* Target Marker */}
                              <div 
                                className="absolute h-full w-[2px] bg-slate-400"
                                style={{ left: `${item.targetScore}%`, zIndex: 3 }}
                                title="Target Benchmark"
                              />
                            </div>
                            <div className="flex justify-between text-[10px] text-slate-500">
                              <span>Your Rating: {item.currentScore}%</span>
                              <span>Target Score: {item.targetScore}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Interactive Roadmap tracker */}
          {roadmap && (
            <div className="glass dark:glass p-6 rounded-3xl">
              <h3 className="text-lg font-bold mb-6 flex items-center space-x-2">
                <Layers className="w-5 h-5 text-secondary" />
                <span>{roadmap.title}</span>
              </h3>

              <div className="space-y-6 relative border-l border-black/10 dark:border-white/10 ml-4 pl-6">
                {(roadmap.milestones as any[]).map((milestone: any, mIdx: number) => (
                  <div key={mIdx} className="relative">
                    {/* Circle Node */}
                    <div className="absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full bg-primary border-4 border-slate-900 flex items-center justify-center z-10" />

                    <h4 className="font-extrabold text-sm text-primary-light mb-3">{milestone.phase}</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {milestone.items.map((item: any) => (
                        <button
                          key={item.id}
                          onClick={() => handleToggleRoadmapItem(item.id, item.completed)}
                          className={`p-3.5 rounded-2xl border text-left flex items-start space-x-3 transition-all ${
                            item.completed 
                              ? 'border-accent bg-accent/5' 
                              : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                        >
                          <CheckCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${item.completed ? 'text-accent-light' : 'text-slate-500'}`} />
                          <span className={`text-xs font-semibold ${item.completed ? 'line-through text-slate-500' : 'text-slate-700 dark:text-slate-300'}`}>
                            {item.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Extra Premium Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl glass dark:glass text-left">
              <h4 className="font-extrabold text-sm mb-2">Resume & Portfolio Builders</h4>
              <p className="text-slate-500 text-xs leading-relaxed mb-4">Generate responsive online portfolios matching your top career recommendation.</p>
              <button 
                onClick={() => setPortfolioModalOpen(true)}
                className="px-4 py-2 border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center space-x-1.5"
              >
                <Briefcase className="w-3.5 h-3.5 text-primary-light" />
                <span>Build Portfolio</span>
              </button>
            </div>
            <div className="p-6 rounded-3xl glass dark:glass text-left">
              <h4 className="font-extrabold text-sm mb-2">College & Internship Placement</h4>
              <p className="text-slate-500 text-xs leading-relaxed mb-4">View customized internship placement opportunities matching your skill score.</p>
              <button 
                onClick={() => setPlacementsModalOpen(true)}
                className="px-4 py-2 border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center space-x-1.5"
              >
                <GraduationCap className="w-3.5 h-3.5 text-secondary-light" />
                <span>View Placements</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Portfolio & Resume Builder Modal */}
      <AnimatePresence>
        {portfolioModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-2xl p-8 rounded-3xl glass dark:glass max-h-[90vh] overflow-y-auto space-y-6"
            >
              <div className="flex justify-between items-start border-b border-black/10 dark:border-white/10 pb-4">
                <div>
                  <span className="text-xs text-primary-light font-bold uppercase tracking-wider">AI Portfolio Generator</span>
                  <h3 className="text-2xl font-black mt-0.5">{user.name}'s Professional Profile</h3>
                </div>
                <button
                  onClick={() => setPortfolioModalOpen(false)}
                  className="p-2 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                  <span className="text-slate-500 font-bold uppercase text-[10px] block mb-1">Target Discipline</span>
                  <h4 className="text-base font-extrabold text-primary-light">{careers[0]?.careerName || "AI Engineer"}</h4>
                  <p className="text-slate-500 mt-2 leading-relaxed">
                    {careers[0]?.reason || "Verified competencies in software design, algorithmic problem solving, and analytical thinking."}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                  <span className="text-slate-500 font-bold uppercase text-[10px] block mb-2">Verified Skill Competencies</span>
                  <div className="flex flex-wrap gap-2">
                    {normalizedSkills.map((s, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20 text-primary-light font-bold">
                        {s.name}: {s.score}%
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                  <span className="text-slate-500 font-bold uppercase text-[10px] block mb-2">Academic & Career Trajectory</span>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {careers[0]?.educationPath || "Bachelor's degree in Computer Science or Mathematics. Hands-on projects in applied AI & systems."}
                  </p>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-black/10 dark:border-white/10">
                <button
                  onClick={handleCopyPortfolio}
                  className="px-4 py-2.5 rounded-xl bg-primary text-white font-bold text-xs flex items-center space-x-2 active:scale-95 transition-all shadow-lg hover:shadow-primary/25"
                >
                  {copiedPortfolio ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedPortfolio ? 'Copied to Clipboard!' : 'Copy Portfolio Markdown'}</span>
                </button>
                <button
                  onClick={() => setPortfolioModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* College & Internship Placements Modal */}
      <AnimatePresence>
        {placementsModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-2xl p-8 rounded-3xl glass dark:glass max-h-[90vh] overflow-y-auto space-y-6"
            >
              <div className="flex justify-between items-start border-b border-black/10 dark:border-white/10 pb-4">
                <div>
                  <span className="text-xs text-secondary-light font-bold uppercase tracking-wider">Placement Partner Network</span>
                  <h3 className="text-2xl font-black mt-0.5">Matched Internship Drives</h3>
                </div>
                <button
                  onClick={() => setPlacementsModalOpen(false)}
                  className="p-2 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                {[
                  {
                    id: 'plc-1',
                    role: `${careers[0]?.careerName || 'AI'} Development Apprentice`,
                    org: 'InnovateX Global Labs',
                    type: 'Remote Internship',
                    stipend: '$1,200/mo',
                    match: '96%',
                    skills: ['Python', 'Problem Solving', 'Mathematics']
                  },
                  {
                    id: 'plc-2',
                    role: 'Junior Fullstack & Data Fellow',
                    org: 'NextGen Systems Institute',
                    type: 'Hybrid Placement',
                    stipend: '$1,400/mo',
                    match: '91%',
                    skills: ['Coding', 'Design Thinking', 'Communication']
                  },
                  {
                    id: 'plc-3',
                    role: 'Cognitive Computing Summer Trainee',
                    org: 'AI Research Alliance',
                    type: 'On-Site Cohort',
                    stipend: '$1,100/mo',
                    match: '87%',
                    skills: ['Critical Thinking', 'Mathematics']
                  }
                ].map((item) => (
                  <div key={item.id} className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-extrabold text-sm">{item.role}</h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent/10 border border-accent/20 text-accent-light">
                          {item.match} Fit
                        </span>
                      </div>
                      <p className="text-slate-500 mt-1 text-[11px]">{item.org} • {item.type} • <span className="font-semibold text-primary-light">{item.stipend}</span></p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {item.skills.map((sk, sIdx) => (
                          <span key={sIdx} className="px-2 py-0.5 rounded bg-black/5 dark:bg-white/5 text-[9px] font-bold text-slate-500">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => handleApplyPlacement(item.id)}
                      disabled={appliedPlacements[item.id]}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 flex-shrink-0 active:scale-95 ${
                        appliedPlacements[item.id]
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-primary text-white hover:bg-primary-dark shadow-md'
                      }`}
                    >
                      {appliedPlacements[item.id] ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Applied!</span>
                        </>
                      ) : (
                        <>
                          <span>Apply Now</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-4 border-t border-black/10 dark:border-white/10">
                <button
                  onClick={() => setPlacementsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Sticky AI Chatbot Mentorship Widget */}
      <div className="fixed bottom-6 right-6 z-40">
        <button 
          onClick={() => setChatOpen(!chatOpen)}
          className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary to-secondary text-white shadow-xl hover:shadow-primary/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-all text-glow"
        >
          {chatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        </button>

        <AnimatePresence>
          {chatOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.95 }}
              className="absolute bottom-16 right-0 w-[350px] sm:w-[400px] h-[500px] rounded-3xl glass dark:glass border shadow-2xl flex flex-col justify-between overflow-hidden"
            >
              {/* Chat Header */}
              <div className="p-4 bg-primary text-white flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-glow" />
                  <span className="font-bold text-sm">AI Mentor Chat</span>
                </div>

              </div>

              {/* Chat messages */}
              <div className="flex-grow p-4 overflow-y-auto space-y-4 text-xs">
                {chatHistory.map((chat, idx) => (
                  <div key={idx} className={`flex ${chat.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-3.5 rounded-2xl max-w-[80%] leading-relaxed ${
                      chat.sender === 'user' 
                        ? 'bg-primary text-white rounded-tr-none' 
                        : 'bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-tl-none text-slate-700 dark:text-slate-300'
                    }`}>
                      {chat.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-tl-none flex items-center space-x-2 text-slate-500">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Mentor is thinking...</span>
                    </div>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Chat Footer Quick prompts & Form */}
              <div className="p-4 border-t border-black/10 dark:border-white/10 space-y-3 bg-black/5 dark:bg-black/20">
                
                {/* Render Quick Prompts only if history is short */}
                {chatHistory.length <= 2 && (
                  <div className="flex flex-wrap gap-1">
                    {quickPrompts.map((qp, qIdx) => (
                      <button
                        key={qIdx}
                        onClick={() => handleSendChat(qp)}
                        className="p-2 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[10px] text-slate-500 border border-black/5 dark:border-white/5 text-left truncate max-w-full"
                      >
                        {qp}
                      </button>
                    ))}
                  </div>
                )}

                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSendChat(''); }}
                  className="flex space-x-2"
                >
                  <input 
                    type="text" 
                    placeholder="Ask a question..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-grow px-4 py-2.5 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:border-primary focus:outline-none text-xs"
                  />
                  <button 
                    type="submit"
                    disabled={chatLoading}
                    className="p-2.5 rounded-xl bg-primary text-white flex items-center justify-center active:scale-95 transition-all disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <footer className="py-6 border-t border-black/10 dark:border-white/10 text-center text-xs text-slate-500">
        <span>SkillPath AI Dashboard © 2026. All rights reserved.</span>
      </footer>
    </div>
  );
}
