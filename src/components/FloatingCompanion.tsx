import React, { useState } from 'react';
import { X, Sparkles, Mic, Code2, Minimize2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RobotCompanion } from './RobotCompanion';
import { RobotExpression } from '../types';

const QUICK_MOODS: { expr: RobotExpression; label: string; msg: string }[] = [
  { expr: 'happy', label: 'Happy', msg: 'You’re doing amazing! Let’s keep shipping breakthroughs.' },
  { expr: 'thinking', label: 'Thinking', msg: 'Break the problem into tiny steps before coding.' },
  { expr: 'encouraging', label: 'Encourage', msg: 'You’ve got this! Every bug makes your intuition sharper.' },
  { expr: 'confused', label: 'Confused', msg: 'Wait—let’s trace that variable line by line together!' },
  { expr: 'talking', label: 'Speak', msg: 'Want a quick warm-up inside the AI Interview Room?' },
  { expr: 'celebrating', label: 'Celebrate', msg: 'High five! Time to celebrate your learning streak!' },
];

export const FloatingCompanion: React.FC = () => {
  const { settings, robotExpression, robotMessage, setRobotState, setActivePage, launchInterviewRoom, activePage } =
    useApp();
  const [open, setOpen] = useState(false);

  if (!settings.companionVisible || activePage === 'interview-room') return null;

  return (
    <div className="fixed bottom-20 right-4 z-40 lg:bottom-6 lg:right-6 flex flex-col items-end gap-3">
      {open && (
        <div className="glass-card w-80 rounded-3xl p-4 animate-scale-in border-violet-300/50 dark:border-violet-500/30 shadow-glow">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <RobotCompanion expression={robotExpression} size="sm" animated={false} />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  Lumi AI <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                </p>
                <p className="text-[11px] font-medium text-violet-600 dark:text-violet-300">
                  Interactive Study Companion
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-violet-500/10 hover:text-violet-600 transition"
              aria-label="Minimize Lumi"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-2xl bg-violet-50/90 dark:bg-white/5 border border-violet-200/60 dark:border-white/10 p-3 text-xs leading-relaxed text-slate-700 dark:text-violet-100 mb-3">
            “{robotMessage}”
          </div>

          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Preview Lumi’s Expressions
          </p>
          <div className="grid grid-cols-3 gap-1.5 mb-3">
            {QUICK_MOODS.map((m) => (
              <button
                key={m.expr}
                onClick={() => setRobotState(m.expr, m.msg)}
                className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold border transition ${
                  robotExpression === m.expr
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent shadow-sm'
                    : 'bg-white/60 dark:bg-white/5 border-violet-200/60 dark:border-white/10 text-slate-700 dark:text-violet-200 hover:border-violet-400'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setActivePage('coding');
                setOpen(false);
              }}
              className="btn-secondary !py-2 !text-xs"
            >
              <Code2 className="w-3.5 h-3.5" /> Code Lab
            </button>
            <button
              onClick={() => {
                launchInterviewRoom();
                setOpen(false);
              }}
              className="btn-primary !py-2 !text-xs"
            >
              <Mic className="w-3.5 h-3.5" /> AI Room
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="group relative flex items-center gap-2 rounded-full p-1 pr-3.5 glass-card shadow-glow hover:scale-105 transition-transform border-violet-300/60 dark:border-violet-400/35"
        title="Open Lumi AI Companion"
      >
        <RobotCompanion expression={robotExpression} size="xs" animated={!open} />
        <div className="hidden sm:flex flex-col items-start text-left">
          <span className="text-[11px] font-bold text-slate-900 dark:text-white leading-tight">Lumi AI</span>
          <span className="text-[10px] font-medium text-violet-600 dark:text-violet-300 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Online
          </span>
        </div>
        {open && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-violet-600 text-white shadow">
            <X className="h-3 w-3" />
          </span>
        )}
      </button>
    </div>
  );
};
