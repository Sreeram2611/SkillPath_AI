'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, User, Mail, Lock, ArrowRight, ShieldAlert, Loader2, Link2 } from 'lucide-react';
import { authAPI } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'TEACHER' | 'PARENT'>('STUDENT');
  const [parentEmail, setParentEmail] = useState('');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !role) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await authAPI.register({
        name,
        email,
        password,
        role,
        parentEmail: role === 'STUDENT' ? parentEmail : undefined,
        teacherEmail: role === 'STUDENT' ? teacherEmail : undefined,
      });

      if (role === 'TEACHER') {
        router.push('/teacher');
      } else if (role === 'PARENT') {
        router.push('/parent');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create account. Email may already be in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-6 overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-[-20%] left-[-20%] w-[600px] h-[600px] rounded-full bg-primary/20 blur-[130px] -z-10" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[600px] h-[600px] rounded-full bg-secondary/15 blur-[130px] -z-10" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg p-8 rounded-3xl glass dark:glass relative z-10 my-8"
      >
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-2.5 mb-4 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white">
              <Compass className="w-4.5 h-4.5" />
            </div>
            <span className="text-lg font-bold">SkillPath AI</span>
          </Link>
          <h2 className="text-2xl font-extrabold tracking-tight">Create Account</h2>
          <p className="text-slate-500 text-xs mt-1">Unlock AI career discovery and track your strengths</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-500/20 bg-red-500/10 flex items-center space-x-3 text-red-400 text-xs">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-5">
          {/* User Role Selection Tabs */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">I am registering as a</label>
            <div className="grid grid-cols-3 gap-2">
              {(['STUDENT', 'TEACHER', 'PARENT'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    role === r 
                      ? 'border-primary bg-primary/10 text-primary-light shadow-md' 
                      : 'border-black/10 dark:border-white/10 text-slate-500 hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  {r.charAt(0) + r.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="John Doe"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:border-primary focus:outline-none transition-colors text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
              <input 
                type="email" 
                placeholder="name@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:border-primary focus:outline-none transition-colors text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
              <input 
                type="password" 
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:border-primary focus:outline-none transition-colors text-sm"
              />
            </div>
          </div>

          {/* Conditional Linking fields for Student Role */}
          <AnimatePresence>
            {role === 'STUDENT' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden space-y-4 pt-2"
              >
                <div>
                  <div className="flex items-center space-x-1.5 mb-2">
                    <Link2 className="w-3.5 h-3.5 text-slate-500" />
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Parent Email (Optional)</label>
                  </div>
                  <input 
                    type="email" 
                    placeholder="parent@example.com"
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:border-primary focus:outline-none transition-colors text-sm"
                  />
                </div>
                <div>
                  <div className="flex items-center space-x-1.5 mb-2">
                    <Link2 className="w-3.5 h-3.5 text-slate-500" />
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Teacher Email (Optional)</label>
                  </div>
                  <input 
                    type="email" 
                    placeholder="teacher@example.com"
                    value={teacherEmail}
                    onChange={(e) => setTeacherEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:border-primary focus:outline-none transition-colors text-sm"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-bold text-sm hover:shadow-lg hover:shadow-primary/25 transition-all flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Sign Up</span>}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-slate-500">
          <span>Already have an account? </span>
          <Link href="/auth/login" className="text-primary-light hover:underline font-bold">
            Sign In
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
