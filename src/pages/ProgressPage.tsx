import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, ArrowRight, Sparkles, TrendingUp, CalendarDays, Target } from 'lucide-react';
import {
  HEATMAP_WEEKS,
  LANGUAGE_PROFICIENCY,
  SKILL_RADAR_DATA,
  WEAK_AREAS,
  WEEKLY_PROGRESS_DATA,
} from '../data/progressData';
import { useApp } from '../context/AppContext';
import { ProgressRing } from '../components/ProgressRing';
import { RobotCompanion } from '../components/RobotCompanion';

export const ProgressPage: React.FC = () => {
  const { stats, isDark, setActivePage, launchInterviewRoom, robotExpression } = useApp();

  const heatColor = (lvl: number) => {
    if (lvl === 0) return 'bg-violet-200/40 dark:bg-white/6';
    if (lvl === 1) return 'bg-violet-300/65 dark:bg-violet-900/80';
    if (lvl === 2) return 'bg-violet-400/80 dark:bg-violet-700';
    if (lvl === 3) return 'bg-indigo-500 dark:bg-indigo-500';
    return 'bg-blue-600 dark:bg-sky-400';
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Summary Header */}
      <section className="glass-card rounded-[28px] p-6 grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
        <div className="md:col-span-2 flex items-center gap-4">
          <RobotCompanion expression={robotExpression} size="md" animated={false} />
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/12 px-2.5 py-0.5 text-[11px] font-bold text-violet-700 dark:text-violet-300">
              <Sparkles className="w-3 h-3" /> Weekly Trajectory
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              You’re in the Top 18% this week
            </h2>
            <p className="text-xs text-slate-600 dark:text-violet-200/80 mt-0.5">
              Coding velocity jumped +14% and interview communication climbed +11%.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-around md:col-span-2 gap-4">
          <ProgressRing value={stats.codingScore} size={86} strokeWidth={8} sublabel="Coding" />
          <ProgressRing value={84} size={86} strokeWidth={8} sublabel="Speaking" />
          <ProgressRing value={stats.interviewReadiness} size={86} strokeWidth={8} sublabel="Ready" />
        </div>
      </section>

      {/* Main Charts */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-violet-500" /> Performance Over Time
              </h3>
              <p className="text-xs text-slate-500 dark:text-violet-300/75">Daily coding accuracy &amp; interview scores</p>
            </div>
          </div>
          <div className="h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_PROGRESS_DATA} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="progC" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="progI" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(124,58,237,0.12)'} />
                <XAxis dataKey="day" stroke={isDark ? '#a8a0d1' : '#64748b'} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis domain={[50, 100]} stroke={isDark ? '#a8a0d1' : '#64748b'} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid rgba(124,58,237,0.25)',
                    background: isDark ? '#1a1338' : '#ffffff',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="coding" name="Coding" stroke="#7c3aed" strokeWidth={2.5} fill="url(#progC)" />
                <Area type="monotone" dataKey="interview" name="Interview" stroke="#2563eb" strokeWidth={2.5} fill="url(#progI)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar Chart */}
        <div className="xl:col-span-5 glass-card rounded-3xl p-6">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-blue-500" /> Competency Radar
          </h3>
          <p className="text-xs text-slate-500 dark:text-violet-300/75 mb-2">Current profile vs. target engineer benchmark</p>
          <div className="h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={SKILL_RADAR_DATA}>
                <PolarGrid stroke={isDark ? 'rgba(255,255,255,0.12)' : 'rgba(124,58,237,0.18)'} />
                <PolarAngleAxis dataKey="skill" stroke={isDark ? '#c4b5fd' : '#334155'} fontSize={11} />
                <Radar name="Target" dataKey="target" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.14} strokeWidth={2} strokeDasharray="4 4" />
                <Radar name="You" dataKey="score" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.35} strokeWidth={2.5} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    background: isDark ? '#1a1338' : '#ffffff',
                    border: '1px solid rgba(124,58,237,0.25)',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Languages + Weak Areas */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Coding Proficiency by Language</h3>
          <div className="space-y-4">
            {LANGUAGE_PROFICIENCY.map((lang) => (
              <div key={lang.name}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-slate-800 dark:text-white">{lang.name}</span>
                  <span className="text-slate-500 dark:text-violet-300/80 font-semibold">
                    {lang.lessons} lessons • <strong className="text-slate-900 dark:text-white">{lang.score}%</strong>
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-violet-200/50 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${lang.score}%`, backgroundColor: lang.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" /> Focus Areas &amp; AI Recommendations
            </h3>
          </div>
          <div className="space-y-3">
            {WEAK_AREAS.map((w) => (
              <div
                key={w.id}
                className="rounded-2xl bg-white/60 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">{w.area}</span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                        w.impact === 'High'
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                      }`}
                    >
                      {w.impact} ROI
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-violet-200/80">{w.recommendation}</p>
                  <p className="text-[10px] font-bold text-violet-600 dark:text-violet-300">Current mastery: {w.accuracy}%</p>
                </div>
                <button
                  onClick={() => (w.ctaPage === 'coding' ? setActivePage('coding') : launchInterviewRoom())}
                  className="btn-secondary !py-2 !px-3 !text-xs shrink-0"
                >
                  Practice <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Activity Heatmap */}
      <section className="glass-card rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-violet-500" /> 14-Week Consistency Heatmap
          </h3>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 dark:text-violet-300/75">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((l) => (
              <span key={l} className={`h-3 w-3 rounded-[4px] ${heatColor(l)}`} />
            ))}
            <span>More</span>
          </div>
        </div>
        <div className="overflow-x-auto pb-1">
          <div className="inline-flex gap-1.5">
            {HEATMAP_WEEKS.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-1.5">
                {week.map((lvl, di) => (
                  <div
                    key={di}
                    title={`Week ${wi + 1}, Day ${di + 1}: Intensity ${lvl}/4`}
                    className={`h-4 w-4 sm:h-5 sm:w-5 rounded-md transition-transform hover:scale-125 ${heatColor(lvl)}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
