'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  ArrowLeft,
  ArrowRight,
  Save,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  BookOpen,
  Award,
  BarChart3,
  Layers,
  Check,
  ChevronRight,
  RotateCcw
} from 'lucide-react';
import { studentAPI } from '@/lib/api';

interface QuestionOption {
  id: 'A' | 'B' | 'C' | 'D';
  text: string;
}

interface Question {
  id: string;
  step: 1 | 2 | 3 | 4;
  question: string;
  options: QuestionOption[];
  primaryCompetency: string;
  secondaryCompetency?: string;
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  marks: number;
  academicLevel: string;
}

const STEPS = [
  { id: 1, title: 'Step 1: Interests & Foundational Knowledge', desc: 'Identify vocational passion domains and baseline subject knowledge.' },
  { id: 2, title: 'Step 2: Analytical Thinking & Problem-Solving', desc: 'Evaluated reasoning, pattern discovery, logic puzzles, and quantitative deduction.' },
  { id: 3, title: 'Step 3: Technical & Academic Knowledge', desc: 'Tested proficiency in programming, computer systems, algorithms, and cybersecurity.' },
  { id: 4, title: 'Step 4: Applied Competencies & Final Submission', desc: 'Tested communication, creative problem-solving, leadership scenarios, and research validity.' }
];

const CAREER_INTEREST_OPTIONS = [
  { id: 'tech', label: '💻 Technology & Software', desc: 'Coding, AI, Cloud, Cybersecurity, Robotics' },
  { id: 'health', label: '🧬 Healthcare & Life Sciences', desc: 'Medicine, Biotech, Nursing, Pharmacy' },
  { id: 'creative', label: '🎨 Creative Arts & Design', desc: 'UI/UX, Media, Animation, Architecture' },
  { id: 'business', label: '📈 Business & Entrepreneurship', desc: 'Finance, Marketing, Management, Law' },
  { id: 'science', label: '🔬 Scientific Research & Analytics', desc: 'Data Science, Physics, Chemistry, Space' },
  { id: 'social', label: '🤝 Education & Public Service', desc: 'Teaching, Social Work, Policy, NGOs' }
];

const LEARNING_STYLES = [
  { val: 'visual', label: '🎨 Visual Learner', desc: 'Best with video diagrams, color flowcharts, and architectural maps.' },
  { val: 'auditory', label: '🔊 Auditory Learner', desc: 'Best with podcasts, group discussions, and spoken lectures.' },
  { val: 'reading', label: '📚 Reading / Writing Learner', desc: 'Best with comprehensive textbooks, documentation, and written notes.' },
  { val: 'kinesthetic', label: '🛠️ Kinesthetic Learner', desc: 'Best with interactive coding labs, physical workshops, and hands-on building.' }
];

export default function AssessmentPage() {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  // Assessment Question Bank State
  const [questions, setQuestions] = useState<Question[]>([]);
  const [activeQuestionIds, setActiveQuestionIds] = useState<string[]>([]);
  const [studentAnswers, setStudentAnswers] = useState<Record<string, string>>({});
  const [interests, setInterests] = useState<string[]>(['tech', 'science']);
  const [learningStyle, setLearningStyle] = useState('visual');

  // Confirmation Modal and Scorecard State
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<any | null>(null);

  // Load questions and active draft from backend on mount
  useEffect(() => {
    async function loadAssessmentSession() {
      setLoading(true);
      try {
        const res = await studentAPI.getAssessmentQuestions();
        if (res && res.questions) {
          setQuestions(res.questions);
          setActiveQuestionIds(res.activeQuestionIds || res.questions.map((q: any) => q.id));

          if (res.draftAnswers && Object.keys(res.draftAnswers).length > 0) {
            setStudentAnswers(res.draftAnswers);
            setMessage('Resumed your active assessment session with saved answers.');
            setTimeout(() => setMessage(''), 4000);
          }
          if (res.draftInterests && res.draftInterests.length > 0) {
            setInterests(res.draftInterests);
          }
          if (res.draftLearningStyle) {
            setLearningStyle(res.draftLearningStyle);
          }
        }
      } catch (err: any) {
        console.error('Failed to load assessment questions:', err);
        setMessage('Failed to load questions: ' + (err.message || 'Server error'));
      } finally {
        setLoading(false);
      }
    }
    loadAssessmentSession();
  }, []);

  const handleSelectOption = (questionId: string, optionId: string) => {
    setStudentAnswers(prev => ({
      ...prev,
      [questionId]: optionId
    }));
  };

  const handleToggleInterest = (id: string) => {
    setInterests(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const saveDraft = async () => {
    setSavingDraft(true);
    try {
      await studentAPI.saveAssessmentDraft({
        studentAnswers,
        activeQuestionIds,
        interests,
        learningStyle
      });
      setMessage('Draft progress saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setMessage('Failed to save draft: ' + err.message);
    } finally {
      setSavingDraft(false);
    }
  };

  const handleNext = async () => {
    // Auto-save progress on step change
    studentAPI.saveAssessmentDraft({
      studentAnswers,
      activeQuestionIds,
      interests,
      learningStyle
    }).catch(() => {});

    if (activeStep < STEPS.length - 1) {
      setActiveStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setShowConfirmModal(true);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFinalSubmit = async () => {
    setShowConfirmModal(false);
    setSubmitting(true);
    try {
      const res = await studentAPI.submitAssessment({
        studentAnswers,
        activeQuestionIds,
        interests,
        learningStyle
      });

      if (res && res.evaluation) {
        setEvaluationResult(res.evaluation);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setMessage('Assessment evaluated! Redirecting to dashboard...');
        setTimeout(() => router.push('/dashboard'), 2000);
      }
    } catch (err: any) {
      setMessage('Submission error: ' + (err.message || 'Evaluation failed'));
      setSubmitting(false);
    }
  };

  // Filter questions for the current step (1, 2, 3, or 4)
  const currentStepNumber = (activeStep + 1) as 1 | 2 | 3 | 4;
  const currentStepQuestions = questions.filter(q => q.step === currentStepNumber);

  // Global question statistics
  const totalQuestionsCount = questions.length;
  const answeredQuestionsCount = Object.keys(studentAnswers).filter(k =>
    activeQuestionIds.includes(k) && studentAnswers[k]
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-radial-gradient-dark">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <h3 className="text-xl font-bold">Loading Knowledge Assessment...</h3>
        <p className="text-slate-500 text-sm mt-1">Preparing objective multi-choice questions across all 6 competencies.</p>
      </div>
    );
  }

  // ==========================================
  // RENDER EVALUATION SCORECARD POST-SUBMISSION
  // ==========================================
  if (evaluationResult) {
    const gradeColors: Record<string, { bg: string; text: string; border: string }> = {
      'A+': { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
      'A': { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/30' },
      'B': { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/30' },
      'C': { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' },
      'D': { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30' },
      'F': { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/30' }
    };
    const gradeStyle = gradeColors[evaluationResult.grade] || gradeColors['B'];

    return (
      <div className="min-h-screen p-6 md:p-12 max-w-4xl w-full mx-auto flex flex-col justify-between">
        <div className="glass dark:glass p-8 md:p-12 rounded-3xl space-y-8">
          
          {/* Header Badge */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-black/10 dark:border-white/10 pb-6 gap-4">
            <div>
              <span className="text-xs font-bold text-primary-light uppercase tracking-wider flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Verified Assessment Completed</span>
              </span>
              <h1 className="text-3xl font-black mt-1">Assessment Evaluation Scorecard</h1>
              <p className="text-slate-500 text-xs mt-1">
                Your knowledge was evaluated objectively against official answer keys across all 6 core competencies.
              </p>
            </div>

            <div className={`px-6 py-4 rounded-2xl border ${gradeStyle.bg} ${gradeStyle.border} text-center flex flex-col items-center justify-center`}>
              <span className="text-xs uppercase font-extrabold tracking-wider text-slate-400">Awarded Grade</span>
              <span className={`text-4xl font-black ${gradeStyle.text}`}>{evaluationResult.grade}</span>
              <span className="text-xs font-bold mt-0.5">{evaluationResult.performance}</span>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-center">
              <span className="text-xs font-bold text-slate-500 uppercase">Score Percentage</span>
              <span className="text-2xl font-black block text-primary-light mt-1">{evaluationResult.overallPercentage}%</span>
            </div>
            <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-center">
              <span className="text-xs font-bold text-slate-500 uppercase">Marks Obtained</span>
              <span className="text-2xl font-black block text-slate-700 dark:text-slate-200 mt-1">
                {evaluationResult.totalMarksEarned} / {evaluationResult.totalMarksAvailable}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-center">
              <span className="text-xs font-bold text-slate-500 uppercase">Correct Answers</span>
              <span className="text-2xl font-black block text-emerald-400 mt-1">{evaluationResult.correctCount}</span>
            </div>
            <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-center">
              <span className="text-xs font-bold text-slate-500 uppercase">Incorrect / Blank</span>
              <span className="text-2xl font-black block text-rose-400 mt-1">
                {evaluationResult.incorrectCount + evaluationResult.unansweredCount}
              </span>
            </div>
          </div>

          {/* Six Competency Dimensions Breakdown */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-primary-light" />
              <span>Evaluated Competency Breakdown (0–100%)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(evaluationResult.competencyScores).map(([compName, score]: [string, any]) => {
                const details = evaluationResult.competencyDetails?.[compName];
                const isStrong = compName === evaluationResult.strongestCompetency;
                const isWeak = evaluationResult.needsImprovement?.includes(compName);

                return (
                  <div key={compName} className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold flex items-center space-x-1.5">
                        <span>{compName}</span>
                        {isStrong && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                            Strongest
                          </span>
                        )}
                        {isWeak && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">
                            Gap
                          </span>
                        )}
                      </span>
                      <span className="font-black text-primary-light text-sm">
                        {score}% <span className="text-[10px] text-slate-500 font-normal">({details?.marksEarned}/{details?.totalMarks} marks)</span>
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-700"
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Topic-Specific Feedback & Guidance */}
          <div className="space-y-3">
            <h3 className="text-lg font-bold flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-primary-light" />
              <span>Key Concept Insights & Recommended Next Steps</span>
            </h3>

            <div className="space-y-2 text-xs">
              {evaluationResult.topicFeedback?.map((tf: any, idx: number) => (
                <div key={idx} className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 flex items-start space-x-2.5">
                  <span className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${tf.mastered ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  <div>
                    <span className="font-bold text-slate-700 dark:text-slate-200">{tf.topic}: </span>
                    <span className="text-slate-500">{tf.feedback}</span>
                  </div>
                </div>
              ))}
            </div>

            {evaluationResult.recommendedNextSteps && evaluationResult.recommendedNextSteps.length > 0 && (
              <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 space-y-2 mt-4 text-xs">
                <span className="font-bold text-primary-light uppercase tracking-wider block">Targeted Next Steps:</span>
                <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc list-inside">
                  {evaluationResult.recommendedNextSteps.map((step: string, i: number) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Action Bar */}
          <div className="pt-6 border-t border-black/10 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              onClick={() => {
                setEvaluationResult(null);
                setActiveStep(0);
                window.location.reload();
              }}
              className="px-5 py-3 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold transition-all flex items-center space-x-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Assessment</span>
            </button>

            <button
              onClick={() => router.push('/dashboard')}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-extrabold text-sm hover:shadow-lg hover:shadow-primary/25 transition-all flex items-center space-x-2 active:scale-95"
            >
              <span>Proceed to Student Dashboard & Live Radar</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN 4-STEP ASSESSMENT WIZARD FORM
  // ==========================================
  return (
    <div className="relative min-h-screen p-6 md:p-12 flex flex-col justify-between">
      {/* Background radial elements */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] -z-10" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[100px] -z-10" />

      {/* Top Header */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white">
            <Compass className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-lg font-bold block">SkillPath AI</span>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Knowledge Assessment</span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="text-right hidden sm:block">
            <span className="text-xs text-slate-500 block">Progress</span>
            <span className="text-xs font-bold text-primary-light">
              {answeredQuestionsCount} of {totalQuestionsCount} Answered
            </span>
          </div>

          <button
            onClick={saveDraft}
            disabled={savingDraft || submitting}
            className="px-4 py-2 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold transition-all flex items-center space-x-2 active:scale-95 disabled:opacity-50"
            title="Save your current answers to continue later"
          >
            {savingDraft ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Save Draft</span>
          </button>
        </div>
      </header>

      {/* Main Form content */}
      <main className="max-w-4xl w-full mx-auto flex-grow flex flex-col justify-center my-4">
        {message && (
          <div className="mb-6 p-4 rounded-xl border border-primary/20 bg-primary/10 text-primary-light text-xs font-semibold text-center">
            {message}
          </div>
        )}

        {/* Global Step Progress Indicator */}
        <div className="mb-8 space-y-2">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500">
            <span>{STEPS[activeStep].title}</span>
            <span>Step {activeStep + 1} of {STEPS.length}</span>
          </div>
          <div className="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-secondary"
              animate={{ width: `${((activeStep + 1) / STEPS.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {submitting ? (
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-6 glass dark:glass rounded-3xl">
            <Loader2 className="w-12 h-12 text-primary-light animate-spin" />
            <div className="space-y-2">
              <h3 className="text-2xl font-extrabold tracking-tight">Evaluating Your Knowledge Answers...</h3>
              <p className="text-slate-500 text-sm max-w-sm mx-auto">
                SkillPath AI is scoring your responses against answer keys, computing competency marks, and updating your skill radar.
              </p>
            </div>
          </div>
        ) : (
          <div className="glass dark:glass p-6 md:p-10 rounded-3xl relative overflow-hidden space-y-8">
            <div>
              <span className="text-xs text-primary-light font-bold uppercase tracking-wider">
                Assessment Section {activeStep + 1}
              </span>
              <h2 className="text-2xl md:text-3xl font-extrabold mt-1 mb-1">
                {STEPS[activeStep].title.split(':')[1]?.trim() || STEPS[activeStep].title}
              </h2>
              <p className="text-slate-500 text-sm">{STEPS[activeStep].desc}</p>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                {/* ==================================================== */}
                {/* STEP 1: CAREER INTERESTS & FOUNDATIONAL QUESTIONS     */}
                {/* ==================================================== */}
                {activeStep === 0 && (
                  <div className="space-y-8">
                    {/* Career Interest Areas (Subjective preference collected separately) */}
                    <div className="space-y-3 p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                      <div>
                        <span className="font-extrabold text-sm block">1A. Career Interest Domains</span>
                        <p className="text-slate-500 text-xs mt-0.5">
                          Select the career tracks you are most excited to explore. (Preferences are used for career roadmaps and do not alter knowledge marks).
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
                        {CAREER_INTEREST_OPTIONS.map(item => {
                          const isSelected = interests.includes(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleToggleInterest(item.id)}
                              className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                                isSelected
                                  ? 'border-primary bg-primary/10 shadow-sm shadow-primary/20 text-white'
                                  : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'
                              }`}
                            >
                              <div className="flex items-center justify-between w-full">
                                <span className="font-bold text-xs">{item.label}</span>
                                {isSelected && <Check className="w-3.5 h-3.5 text-primary-light" />}
                              </div>
                              <span className="text-[10px] text-slate-500 mt-1">{item.desc}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Step 1 Evaluated MCQs */}
                    <div className="space-y-6">
                      <div className="border-b border-black/10 dark:border-white/10 pb-2">
                        <span className="font-extrabold text-sm block">1B. Foundational Knowledge Questions</span>
                        <p className="text-slate-500 text-xs mt-0.5">
                          Answer each multiple-choice question carefully. (1 mark per correct answer).
                        </p>
                      </div>

                      {currentStepQuestions.map((q, idx) => (
                        <QuestionCard
                          key={q.id}
                          questionNumber={idx + 1}
                          question={q}
                          selectedOption={studentAnswers[q.id]}
                          onSelect={(optId) => handleSelectOption(q.id, optId)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* ==================================================== */}
                {/* STEP 2: ANALYTICAL THINKING & PROBLEM SOLVING MCQS   */}
                {/* ==================================================== */}
                {activeStep === 1 && (
                  <div className="space-y-6">
                    <div className="border-b border-black/10 dark:border-white/10 pb-2">
                      <span className="font-extrabold text-sm block">Analytical Aptitude & Logical Reasoning Questions</span>
                      <p className="text-slate-500 text-xs mt-0.5">
                        These questions evaluate sequence recognition, deduction, mathematical logic, and quantitative interpretation.
                      </p>
                    </div>

                    {currentStepQuestions.map((q, idx) => (
                      <QuestionCard
                        key={q.id}
                        questionNumber={idx + 1}
                        question={q}
                        selectedOption={studentAnswers[q.id]}
                        onSelect={(optId) => handleSelectOption(q.id, optId)}
                      />
                    ))}
                  </div>
                )}

                {/* ==================================================== */}
                {/* STEP 3: TECHNICAL & ACADEMIC KNOWLEDGE MCQS          */}
                {/* ==================================================== */}
                {activeStep === 2 && (
                  <div className="space-y-6">
                    <div className="border-b border-black/10 dark:border-white/10 pb-2">
                      <span className="font-extrabold text-sm block">Technical Aptitude & Computing Foundations</span>
                      <p className="text-slate-500 text-xs mt-0.5">
                        These questions test fundamental programming logic, networking protocols, data structures, and cybersecurity.
                      </p>
                    </div>

                    {currentStepQuestions.map((q, idx) => (
                      <QuestionCard
                        key={q.id}
                        questionNumber={idx + 1}
                        question={q}
                        selectedOption={studentAnswers[q.id]}
                        onSelect={(optId) => handleSelectOption(q.id, optId)}
                      />
                    ))}
                  </div>
                )}

                {/* ==================================================== */}
                {/* STEP 4: COMMUNICATION, CREATIVITY, LEADERSHIP & RES  */}
                {/* ==================================================== */}
                {activeStep === 3 && (
                  <div className="space-y-8">
                    <div className="space-y-6">
                      <div className="border-b border-black/10 dark:border-white/10 pb-2">
                        <span className="font-extrabold text-sm block">Applied Professional Scenarios</span>
                        <p className="text-slate-500 text-xs mt-0.5">
                          Objectively evaluate best practices across communication, team leadership, creative design empathy, and research validation.
                        </p>
                      </div>

                      {currentStepQuestions.map((q, idx) => (
                        <QuestionCard
                          key={q.id}
                          questionNumber={idx + 1}
                          question={q}
                          selectedOption={studentAnswers[q.id]}
                          onSelect={(optId) => handleSelectOption(q.id, optId)}
                        />
                      ))}
                    </div>

                    {/* Learning Style Selection */}
                    <div className="space-y-3 p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                      <div>
                        <span className="font-extrabold text-sm block">Primary Learning Style Preference</span>
                        <p className="text-slate-500 text-xs mt-0.5">
                          How do you best assimilate new technical concepts? (Tailors educational roadmap suggestions).
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        {LEARNING_STYLES.map(style => (
                          <button
                            key={style.val}
                            type="button"
                            onClick={() => setLearningStyle(style.val)}
                            className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-center ${
                              learningStyle === style.val
                                ? 'border-primary bg-primary/10 shadow-sm shadow-primary/20 text-white'
                                : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'
                            }`}
                          >
                            <span className="font-bold text-xs">{style.label}</span>
                            <span className="text-[10px] text-slate-500 mt-1">{style.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Review Summary Notice before Final Submit */}
                    <div className="p-5 rounded-2xl bg-primary/5 border border-primary/20 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="font-bold text-xs text-primary-light">Assessment Review Status</span>
                        <p className="text-slate-400 text-xs">
                          {answeredQuestionsCount === totalQuestionsCount
                            ? 'All 24 questions have been answered. You are ready to submit!'
                            : `${answeredQuestionsCount} of ${totalQuestionsCount} questions answered (${totalQuestionsCount - answeredQuestionsCount} unanswered).`}
                        </p>
                      </div>
                      <span className="text-sm font-extrabold text-primary-light">
                        {Math.round((answeredQuestionsCount / (totalQuestionsCount || 1)) * 100)}% Complete
                      </span>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Navigation Footer */}
      {!submitting && (
        <footer className="max-w-4xl w-full mx-auto flex items-center justify-between pt-6 border-t border-black/10 dark:border-white/10">
          <button
            onClick={handleBack}
            disabled={activeStep === 0 || savingDraft}
            className="px-5 py-3 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold transition-all flex items-center space-x-2 active:scale-95 disabled:opacity-30"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            onClick={handleNext}
            disabled={savingDraft}
            className="px-7 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-extrabold text-xs hover:shadow-lg hover:shadow-primary/25 transition-all flex items-center space-x-2 active:scale-95"
          >
            <span>{activeStep === STEPS.length - 1 ? 'Review & Submit Assessment' : 'Next Step'}</span>
            {activeStep === STEPS.length - 1 ? <Sparkles className="w-4 h-4 text-glow" /> : <ArrowRight className="w-4 h-4" />}
          </button>
        </footer>
      )}

      {/* Confirmation Dialog Modal before final submission */}
      <AnimatePresence>
        {showConfirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass dark:glass max-w-md w-full p-6 md:p-8 rounded-3xl border border-white/10 shadow-2xl space-y-6"
            >
              <div className="w-12 h-12 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary-light">
                <HelpCircle className="w-6 h-6" />
              </div>

              <div>
                <h3 className="text-xl font-black">Submit Assessment for Evaluation?</h3>
                <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                  Once submitted, the backend will grade your responses against official answer keys and calculate your official competency percentages.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-black/10 dark:bg-white/5 border border-black/10 dark:border-white/10 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Questions:</span>
                  <span className="font-bold">{totalQuestionsCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Questions Answered:</span>
                  <span className="font-bold text-emerald-400">{answeredQuestionsCount}</span>
                </div>
                {totalQuestionsCount - answeredQuestionsCount > 0 && (
                  <div className="flex justify-between text-amber-400">
                    <span>Unanswered Questions:</span>
                    <span className="font-bold">{totalQuestionsCount - answeredQuestionsCount}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-3 rounded-xl border border-black/10 dark:border-white/10 text-xs font-bold hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  Keep Reviewing
                </button>
                <button
                  type="button"
                  onClick={handleFinalSubmit}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white text-xs font-black shadow-lg hover:shadow-primary/25 transition-all"
                >
                  Confirm & Submit
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Sub-component: Clean Question Card for Desktop & Mobile
function QuestionCard({
  questionNumber,
  question,
  selectedOption,
  onSelect
}: {
  questionNumber: number;
  question: Question;
  selectedOption?: string;
  onSelect: (optionId: string) => void;
}) {
  return (
    <div className={`p-5 md:p-6 rounded-2xl border transition-all ${
      selectedOption
        ? 'border-primary/40 bg-primary/[0.03]'
        : 'border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02]'
    }`}>
      {/* Question Header & Meta Tags */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center space-x-2">
          <span className="w-6 h-6 rounded-lg bg-primary/20 text-primary-light font-black text-xs flex items-center justify-center">
            {questionNumber}
          </span>
          <span className="text-xs font-bold text-slate-400">
            {question.topic}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-black/10 dark:bg-white/10 text-slate-400">
            {question.primaryCompetency}
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            {question.marks} Mark{question.marks > 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Question Text */}
      <h4 className="text-sm md:text-base font-bold leading-relaxed mb-4 text-slate-800 dark:text-slate-100">
        {question.question}
      </h4>

      {/* Four Selectable Option Cards */}
      <div className="grid grid-cols-1 gap-2.5">
        {question.options.map(opt => {
          const isSelected = selectedOption === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelect(opt.id)}
              className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center space-x-3 active:scale-[0.99] ${
                isSelected
                  ? 'border-primary bg-primary/10 shadow-sm shadow-primary/20 text-slate-900 dark:text-white font-bold'
                  : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className={`w-6 h-6 rounded-lg font-black text-xs flex items-center justify-center flex-shrink-0 transition-colors ${
                isSelected
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-black/10 dark:bg-white/10 text-slate-500'
              }`}>
                {opt.id}
              </span>
              <span className="text-xs leading-relaxed flex-grow">{opt.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
