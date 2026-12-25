'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Mail, Lock, ArrowRight, ShieldAlert, Loader2, Sparkles } from 'lucide-react';
import { authAPI } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Password Reset / OTP states
  const [forgotMode, setForgotMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await authAPI.login({ email, password });
      
      // Role-based routing redirection
      const role = res.user.role;
      if (role === 'TEACHER') {
        router.push('/teacher');
      } else if (role === 'PARENT') {
        router.push('/parent');
      } else if (role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email first.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await authAPI.forgotPassword(email);
      setOtpSent(true);
      setResetMessage('OTP reset code has been sent. Try code 123456.');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) return;
    setLoading(true);
    setError('');
    try {
      await authAPI.verifyOtp(email, otp);
      setResetMessage('Verification successful. You can log in using password "password" for demo accounts.');
      setTimeout(() => {
        setForgotMode(false);
        setOtpSent(false);
        setResetMessage('');
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'Invalid OTP code.');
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
        className="w-full max-w-md p-8 rounded-3xl glass dark:glass relative z-10"
      >
        {/* Branding header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-2.5 mb-4 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white">
              <Compass className="w-4.5 h-4.5" />
            </div>
            <span className="text-lg font-bold">SkillPath AI</span>
          </Link>
          <h2 className="text-2xl font-extrabold tracking-tight">Welcome Back</h2>
          <p className="text-slate-500 text-xs mt-1">Discover your strengths and scale your growth</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-500/20 bg-red-500/10 flex items-center space-x-3 text-red-400 text-xs">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {resetMessage && (
          <div className="mb-6 p-4 rounded-xl border border-accent/20 bg-accent/10 flex items-center space-x-3 text-accent-light text-xs">
            <Sparkles className="w-4 h-4 flex-shrink-0" />
            <span>{resetMessage}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {!forgotMode ? (
            <motion.form 
              key="login-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleLogin} 
              className="space-y-5"
            >
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                  <input 
                    type="email" 
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:border-primary focus:outline-none transition-colors text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Password</label>
                  <button 
                    type="button" 
                    onClick={() => { setForgotMode(true); setError(''); }}
                    className="text-xs text-primary-light hover:underline font-semibold"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                  <input 
                    type="password" 
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:border-primary focus:outline-none transition-colors text-sm"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-bold text-sm hover:shadow-lg hover:shadow-primary/25 transition-all flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Sign In</span>}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </motion.form>
          ) : (
            <motion.form 
              key="forgot-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={otpSent ? handleVerifyOtp : handleForgotPassword} 
              className="space-y-5"
            >
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                  <input 
                    type="email" 
                    disabled={otpSent}
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:border-primary focus:outline-none transition-colors text-sm disabled:opacity-50"
                  />
                </div>
              </div>

              {otpSent && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Enter OTP Code</label>
                  <input 
                    type="text" 
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent focus:border-primary focus:outline-none transition-colors text-sm text-center tracking-widest font-bold text-lg"
                  />
                </div>
              )}

              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-primary text-white font-bold text-sm hover:shadow-lg hover:shadow-primary/25 transition-all flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>{otpSent ? 'Verify OTP' : 'Send Recovery OTP'}</span>}
              </button>

              <button 
                type="button" 
                onClick={() => { setForgotMode(false); setOtpSent(false); setError(''); }}
                className="w-full text-center text-xs text-slate-500 hover:text-slate-400 font-semibold"
              >
                Back to Sign In
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="mt-8 text-center text-xs text-slate-500">
          <span>Don't have an account? </span>
          <Link href="/auth/register" className="text-primary-light hover:underline font-bold">
            Create Account
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
