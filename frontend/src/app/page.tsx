'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Compass, 
  Cpu, 
  Award, 
  Users, 
  ArrowRight, 
  Activity, 
  Map, 
  BookOpen, 
  Shield, 
  Menu, 
  X, 
  Sun, 
  Moon,
  ChevronLeft,
  ChevronRight,
  MessageSquare
} from 'lucide-react';

const testimonials = [
  {
    text: "SkillPath AI has revolutionized how we map academic competencies. The AI-driven career matches and skill analyses are incredibly accurate, providing clear developmental pathways.",
    name: "Vinoth Raj",
    role: "UX Design Lead & Career Mentor",
    avatar: "🎨"
  },
  {
    text: "The evaluation analytics and automated growth reports save our department hours of manual assessment. It allows us to provide targeted resources to each student cohort.",
    name: "Dr. Arun Kumar",
    role: "Director of Academic Development",
    avatar: "👨‍🏫"
  },
  {
    text: "Having clear visibility into my child's skill index and career readiness scores provided the empirical data we needed to make confident university decisions.",
    name: "Geetha Krishnan",
    role: "Parent of K-12 Student",
    avatar: "👩‍👩‍👦"
  }
];

export default function LandingPage() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Sync theme with HTML tag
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

  const nextTestimonial = () => {
    setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background blobs for premium glassmorphism glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/20 blur-[120px] pointer-events-none -z-10 animate-pulse-slow" />
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-secondary/15 blur-[150px] pointer-events-none -z-10" />

      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 w-full glass dark:glass border-b border-black/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-lg shadow-primary/30 group-hover:scale-105 transition-transform">
              <Compass className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-light to-secondary-light dark:from-white dark:to-slate-300">
              SkillPath AI
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary transition-colors">Features</a>
            <a href="#stats" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary transition-colors">Analytics</a>
            <a href="#testimonials" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary transition-colors">Testimonials</a>
          </nav>

          {/* Utility Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Theme Toggle */}
            <button 
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>
            <Link 
              href="/auth/login" 
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-primary transition-colors"
            >
              Sign In
            </Link>
            <Link 
              href="/auth/register" 
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary to-primary-dark hover:shadow-lg hover:shadow-primary/35 transition-all active:scale-95"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Trigger */}
          <div className="md:hidden flex items-center space-x-3">
            <button onClick={toggleTheme} className="p-2 rounded-lg border border-black/10 dark:border-white/10">
              {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className="p-2 rounded-lg border border-black/10 dark:border-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-20 left-0 w-full p-6 glass dark:glass z-40 border-b border-black/10 dark:border-white/10"
          >
            <div className="flex flex-col space-y-4">
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium">Features</a>
              <a href="#stats" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium">Analytics</a>
              <a href="#testimonials" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium">Testimonials</a>
              <hr className="border-black/10 dark:border-white/10" />
              <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)} className="py-2 text-center text-lg font-medium">Sign In</Link>
              <Link href="/auth/register" onClick={() => setMobileMenuOpen(false)} className="py-3 text-center text-lg font-bold text-white bg-gradient-to-r from-primary to-primary-dark rounded-xl">Get Started</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-6 pt-24 pb-20 text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary-light text-sm font-semibold mb-6"
        >
          <Cpu className="w-4 h-4" />
          <span>Powered by Advanced EdTech</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl"
        >
          Discover Your <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-light via-secondary-light to-accent-light text-glow">Perfect Career Path</span> with AI
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mt-6 leading-relaxed"
        >
          Identify your strengths, uncover hidden talents, and receive personalized career guidance and roadmaps.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mt-10"
        >
          <Link 
            href="/auth/register?role=STUDENT" 
            className="px-8 py-4 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-primary to-secondary hover:shadow-xl hover:shadow-primary/25 transition-all flex items-center justify-center space-x-2 group hover:scale-105 active:scale-95"
          >
            <span>Start Assessment</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link 
            href="/auth/register?role=STUDENT" 
            className="px-8 py-4 rounded-2xl text-base font-bold border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center justify-center"
          >
            Explore Careers
          </Link>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold">Next-Gen AI Core Features</h2>
          <p className="text-slate-500 mt-4">Everything students, educators, and parents need to secure the future.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            { icon: <Cpu className="text-primary w-6 h-6" />, title: "AI Career Recommendations", text: "Receive 3 top-fit careers mapped using advanced semantic reasoning of your personality and interests." },
            { icon: <Compass className="text-secondary w-6 h-6" />, title: "Skill Discovery", text: "Assess your strengths across 6 fundamental skill dimensions including logical, math, design, and coding skills." },
            { icon: <Users className="text-accent w-6 h-6" />, title: "Personality Analysis", text: "MBTI and RIASEC-inspired profiles analyzing teamwork, leadership, creativity, and analytical thinking." },
            { icon: <Activity className="text-indigo-400 w-6 h-6" />, title: "Progress Tracking", text: "Track your streaks, levels, and achievements with a gamified XP progress system." },
            { icon: <Map className="text-cyan-400 w-6 h-6" />, title: "Career Roadmaps", text: "Interactive milestone nodes guiding you from Beginner, Intermediate, Advanced, to Career Ready." },
            { icon: <BookOpen className="text-emerald-400 w-6 h-6" />, title: "Teacher Insights", text: "Detailed dashboard for educators to monitor assessments, track aggregates, and export reports." }
          ].map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="p-8 rounded-2xl border border-black/5 dark:border-white/5 bg-white/40 dark:bg-white/5 backdrop-blur-md hover:border-primary/40 dark:hover:border-primary/40 hover:-translate-y-1 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                {f.icon}
              </div>
              <h3 className="text-xl font-bold mb-3">{f.title}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats" className="py-20 glass dark:glass border-y border-black/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {[
            { value: "12,000+", label: "Students Assessed" },
            { value: "150+", label: "Careers Database" },
            { value: "20+", label: "Skills Evaluated" },
            { value: "98.4%", label: "Success Rating" }
          ].map((s, i) => (
            <div key={i} className="flex flex-col items-center">
              <span className="text-4xl md:text-5xl font-black text-primary-light bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary text-glow">{s.value}</span>
              <span className="text-slate-500 dark:text-slate-400 font-semibold mt-2 text-sm uppercase tracking-wider">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="max-w-7xl mx-auto px-6 py-28 relative">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold">Loved by Students & Teachers</h2>
          <p className="text-slate-500 mt-4">Read what our community has to say about SkillPath AI.</p>
        </div>

        {/* Carousel Container */}
        <div className="relative max-w-4xl mx-auto px-4 md:px-12">
          <div className="overflow-hidden min-h-[220px] p-8 rounded-3xl border border-black/5 dark:border-white/5 bg-white/40 dark:bg-white/5 backdrop-blur-md shadow-2xl relative flex flex-col justify-center items-center text-center">
            
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTestimonial}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center"
              >
                <div className="text-4xl mb-4">{testimonials[activeTestimonial].avatar}</div>
                <p className="text-lg md:text-xl italic font-medium leading-relaxed max-w-2xl text-slate-700 dark:text-slate-300">
                  "{testimonials[activeTestimonial].text}"
                </p>
                <h4 className="font-extrabold text-primary-light mt-6 text-base">{testimonials[activeTestimonial].name}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 uppercase font-semibold tracking-wider">{testimonials[activeTestimonial].role}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Carousel Navigation */}
          <div className="flex justify-center items-center space-x-6 mt-8">
            <button 
              onClick={prevTestimonial}
              className="p-3 rounded-full border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 active:scale-95 transition-all"
              aria-label="Previous Testimonial"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Pagination Dots */}
            <div className="flex items-center space-x-2">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTestimonial(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                    activeTestimonial === idx 
                      ? 'bg-primary w-6' 
                      : 'bg-black/25 dark:bg-white/25 hover:bg-black/40 dark:hover:bg-white/40'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>

            <button 
              onClick={nextTestimonial}
              className="p-3 rounded-full border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 active:scale-95 transition-all"
              aria-label="Next Testimonial"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-6xl mx-auto px-6 pb-28">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-tr from-primary/90 to-secondary/80 text-white p-12 md:p-20 shadow-2xl flex flex-col items-center text-center">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/5 rounded-full blur-3xl pointer-events-none" />
          <h2 className="text-3xl md:text-5xl font-black max-w-3xl leading-tight">Ready to Discover Your True Career Potential?</h2>
          <p className="text-white/80 max-w-lg mt-4 text-base md:text-lg">Take our 10-minute assessment and unlock custom roadmaps, certifications, and AI mentor guidance.</p>
          <Link 
            href="/auth/register?role=STUDENT" 
            className="px-8 py-4 bg-white text-primary font-bold rounded-2xl mt-8 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center space-x-2"
          >
            <span>Start Free Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/30 backdrop-blur-md py-16">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="flex flex-col space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white">
                <Compass className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold">SkillPath AI</span>
            </div>
            <p className="text-slate-500 text-xs leading-relaxed">AI-powered career exploration, skill metrics, and roadmap planning tool for the modern student.</p>
          </div>
          <div>
            <h5 className="font-bold text-sm mb-4">About</h5>
            <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <li><a href="#" className="hover:text-primary transition-colors">Platform Vision</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Our AI Models</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Careers</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-sm mb-4">Support</h5>
            <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <li><a href="/docs/SkillPath_AI_Documentation.pdf" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors font-semibold">Documentation (PDF Report)</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Terms of Service</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-sm mb-4">Contact</h5>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-loose">Email: support@skillpath.ai<br />Phone: +91 82702 63531</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-black/5 dark:border-white/5 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>© 2026 SkillPath AI Inc. All rights reserved.</span>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-primary transition-colors">Security</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
