'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, BarChart2, Compass, Award } from 'lucide-react';

export interface SkillItem {
  id?: string;
  name: string;
  score: number;
}

interface SkillRadarChartProps {
  skills: SkillItem[];
}

const CANONICAL_SKILLS = [
  'Analytical',
  'Technical',
  'Creative',
  'Communication',
  'Leadership',
  'Research',
];

const ALIAS_MAP: Record<string, string[]> = {
  Analytical: ['analytical', 'mathematics', 'problem solving', 'math'],
  Technical: ['technical', 'coding', 'scripting', 'programming'],
  Creative: ['creative', 'design thinking', 'creativity', 'arts'],
  Communication: ['communication', 'writing', 'speaking'],
  Leadership: ['leadership', 'teamwork'],
  Research: ['research', 'critical thinking', 'investigative', 'science'],
};

export default function SkillRadarChart({ skills }: SkillRadarChartProps) {
  const [viewMode, setViewMode] = useState<'radar' | 'bars'>('radar');
  const [hoveredSkill, setHoveredSkill] = useState<{ name: string; score: number } | null>(null);

  const hasData = skills && skills.length > 0;

  // Map and normalize skills into the 6 canonical competency dimensions
  const normalizedData = CANONICAL_SKILLS.map((canonicalName) => {
    // 1. Direct match
    let found = skills.find(
      (s) => s.name.toLowerCase().trim() === canonicalName.toLowerCase().trim()
    );

    // 2. Fallback alias match for legacy profiles
    if (!found) {
      const aliases = ALIAS_MAP[canonicalName] || [];
      found = skills.find((s) => aliases.includes(s.name.toLowerCase().trim()));
    }

    let rawScore = found ? Number(found.score) : 0;
    // Normalize 1-10 slider scores up to 100 if any legacy data exists
    if (rawScore > 0 && rawScore <= 10) {
      rawScore = Math.min(100, Math.round(rawScore * 10));
    }
    const score = Math.max(0, Math.min(100, rawScore || 0));
    return {
      name: canonicalName,
      score: hasData ? score : 0, // 0 if unassessed
    };
  });

  // Radar geometry configuration
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 95;
  const numSides = normalizedData.length;
  const levels = [0.2, 0.4, 0.6, 0.8, 1.0];

  // Helper to compute (x, y) coordinates on radar
  const getCoordinates = (index: number, valueRatio: number, rOffset = 0) => {
    const angle = (Math.PI * 2 * index) / numSides - Math.PI / 2;
    const r = radius * valueRatio + rOffset;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      angle,
    };
  };

  // Generate polygon points string for data
  const dataPoints = normalizedData
    .map((item, i) => {
      const { x, y } = getCoordinates(i, item.score / 100);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const getProficiencyLabel = (score: number) => {
    if (score >= 85) return { label: 'Expert', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
    if (score >= 70) return { label: 'Proficient', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' };
    if (score >= 55) return { label: 'Intermediate', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' };
    return { label: 'Developing', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' };
  };

  return (
    <div className="w-full select-none">
      {/* View Switcher Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">
            {hasData ? 'Performance Index' : 'Sample Benchmark'}
          </span>
          {!hasData && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Not Assessed
            </span>
          )}
        </div>

        <div className="flex items-center p-1 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-xs">
          <button
            onClick={() => setViewMode('radar')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
              viewMode === 'radar'
                ? 'bg-primary text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Radar
          </button>
          <button
            onClick={() => setViewMode('bars')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center space-x-1 ${
              viewMode === 'bars'
                ? 'bg-primary text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <BarChart2 className="w-3 h-3" />
            <span>Bars</span>
          </button>
        </div>
      </div>

      {/* Main Visual Content */}
      <AnimatePresence mode="wait">
        {viewMode === 'radar' ? (
          <motion.div
            key="radar-view"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="relative flex flex-col items-center justify-center min-h-[300px]"
          >
            {/* SVG Radar */}
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="w-full max-w-[320px] h-[300px] overflow-visible"
            >
              <defs>
                {/* Glowing Radar Fill Gradient */}
                <linearGradient id="skillRadarFill" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.3" />
                </linearGradient>
                <filter id="radarGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Concentric Guide Polygons */}
              {levels.map((level, lIdx) => {
                const ringPoints = Array.from({ length: numSides })
                  .map((_, i) => {
                    const { x, y } = getCoordinates(i, level);
                    return `${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(' ');

                return (
                  <g key={lIdx}>
                    <polygon
                      points={ringPoints}
                      fill="none"
                      stroke="currentColor"
                      strokeDasharray={level === 1 ? undefined : '3 3'}
                      strokeWidth={level === 1 ? '1.5' : '1'}
                      className="text-slate-200 dark:text-slate-700/60"
                    />
                    {/* Ring value markers along top axis */}
                    <text
                      x={cx + 4}
                      y={cy - radius * level - 2}
                      className="text-[8px] fill-slate-400 dark:fill-slate-500 font-mono select-none"
                    >
                      {Math.round(level * 100)}
                    </text>
                  </g>
                );
              })}

              {/* Radial Axis Spokes */}
              {Array.from({ length: numSides }).map((_, i) => {
                const { x, y } = getCoordinates(i, 1);
                return (
                  <line
                    key={i}
                    x1={cx}
                    y1={cy}
                    x2={x}
                    y2={y}
                    stroke="currentColor"
                    strokeWidth="1"
                    className="text-slate-200 dark:text-slate-700/60"
                  />
                );
              })}

              {/* Glowing Background Outline for Visual Depth */}
              <polygon
                points={dataPoints}
                fill="none"
                stroke="#4F46E5"
                strokeWidth="6"
                strokeOpacity="0.2"
                filter="url(#radarGlow)"
              />

              {/* Active Radar Data Polygon */}
              <polygon
                points={dataPoints}
                fill="url(#skillRadarFill)"
                stroke="#6366F1"
                strokeWidth="2.5"
                strokeLinejoin="round"
                className="transition-all duration-500 ease-out"
              />

              {/* Data Node Vertices */}
              {normalizedData.map((item, i) => {
                const { x, y } = getCoordinates(i, item.score / 100);
                const isHovered = hoveredSkill?.name === item.name;

                return (
                  <g
                    key={i}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredSkill(item)}
                    onMouseLeave={() => setHoveredSkill(null)}
                  >
                    {/* Invisible larger hover hit area */}
                    <circle cx={x} cy={y} r="14" fill="transparent" />
                    {/* Outer glow circle on hover */}
                    {isHovered && (
                      <circle
                        cx={x}
                        cy={y}
                        r="9"
                        fill="#06B6D4"
                        fillOpacity="0.4"
                        className="animate-pulse"
                      />
                    )}
                    {/* Main vertex circle */}
                    <circle
                      cx={x}
                      cy={y}
                      r={isHovered ? 6 : 4.5}
                      className="fill-indigo-500 dark:fill-indigo-400 stroke-white dark:stroke-slate-900 transition-all duration-200"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}

              {/* Outer Skill Labels and Score Badges */}
              {normalizedData.map((item, i) => {
                const { x, y, angle } = getCoordinates(i, 1, 24);
                const cosA = Math.cos(angle);
                let textAnchor: 'middle' | 'start' | 'end' = 'middle';
                if (cosA > 0.3) textAnchor = 'start';
                else if (cosA < -0.3) textAnchor = 'end';

                const isHovered = hoveredSkill?.name === item.name;

                return (
                  <g
                    key={i}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredSkill(item)}
                    onMouseLeave={() => setHoveredSkill(null)}
                  >
                    <text
                      x={x}
                      y={y - 4}
                      textAnchor={textAnchor}
                      className={`text-[10px] font-bold transition-colors select-none ${
                        isHovered
                          ? 'fill-indigo-500 dark:fill-indigo-300 font-black'
                          : 'fill-slate-700 dark:fill-slate-300'
                      }`}
                    >
                      {item.name}
                    </text>
                    <text
                      x={x}
                      y={y + 8}
                      textAnchor={textAnchor}
                      className={`text-[9px] font-extrabold select-none ${
                        isHovered
                          ? 'fill-cyan-500 dark:fill-cyan-300'
                          : 'fill-indigo-600 dark:fill-indigo-400'
                      }`}
                    >
                      {item.score}%
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Hover Tooltip / Detail Callout */}
            <div className="min-h-[36px] flex items-center justify-center mt-2 w-full">
              {hoveredSkill ? (
                <div className="flex items-center space-x-2 text-xs bg-slate-900/90 text-white px-3 py-1.5 rounded-xl border border-white/10 shadow-lg">
                  <span className="font-bold">{hoveredSkill.name}:</span>
                  <span className="text-cyan-400 font-extrabold">{hoveredSkill.score}%</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                      getProficiencyLabel(hoveredSkill.score).color
                    }`}
                  >
                    {getProficiencyLabel(hoveredSkill.score).label}
                  </span>
                </div>
              ) : (
                <span className="text-[11px] text-slate-400 italic">
                  Hover over any node or label to inspect metrics
                </span>
              )}
            </div>

            {/* Unassessed Overlay Prompt */}
            {!hasData && (
              <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] rounded-2xl flex flex-col items-center justify-center p-6 text-center z-10">
                <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary-light mb-3">
                  <Compass className="w-5 h-5" />
                </div>
                <h4 className="font-extrabold text-sm text-white mb-1">
                  Skills Not Yet Evaluated
                </h4>
                <p className="text-slate-300 text-xs max-w-[220px] mb-4">
                  Take the interactive assessment to reveal your live skill radar!
                </p>
                <Link
                  href="/assessment"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-bold text-xs shadow-lg hover:shadow-primary/25 active:scale-95 transition-all"
                >
                  Start Assessment
                </Link>
              </div>
            )}
          </motion.div>
        ) : (
          /* Bar Breakdown View */
          <motion.div
            key="bars-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.25 }}
            className="space-y-3.5 py-2 min-h-[300px]"
          >
            {normalizedData.map((item, i) => {
              const prof = getProficiencyLabel(item.score);

              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      {item.name}
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${prof.color}`}>
                        {prof.label}
                      </span>
                      <span className="font-extrabold text-primary-light w-9 text-right">
                        {item.score}%
                      </span>
                    </div>
                  </div>

                  <div className="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.score}%` }}
                      transition={{ duration: 0.6, delay: i * 0.08 }}
                      className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
                    />
                  </div>
                </div>
              );
            })}

            {!hasData && (
              <div className="pt-4 text-center">
                <Link
                  href="/assessment"
                  className="inline-flex items-center space-x-2 text-xs font-bold text-primary-light hover:underline"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Take Assessment to unlock real score tracking</span>
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
