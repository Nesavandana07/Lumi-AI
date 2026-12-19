import React, { useState } from 'react';
import {
  FileText,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Wand2,
  RotateCcw,
} from 'lucide-react';
import { RESUME_ROLES, SAMPLE_RESUME } from '../../data/interviewData';
import { ProgressRing } from '../ProgressRing';
import { useApp } from '../../context/AppContext';

export const ResumeModule: React.FC = () => {
  const { recordModuleScore, setRobotState } = useApp();
  const [roleKey, setRoleKey] = useState<string>('fullstack');
  const [text, setText] = useState<string>(SAMPLE_RESUME);
  const [report, setReport] = useState<{
    atsScore: number;
    matched: string[];
    missing: string[];
    sections: { label: string; score: number; note: string }[];
    rewrites: string[];
  } | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setText(reader.result);
        setRobotState('happy', `Loaded "${file.name}"! Ready for your ATS deep scan.`);
      }
    };
    reader.readAsText(file);
  };

  const analyzeResume = () => {
    const role = RESUME_ROLES[roleKey];
    const lower = text.toLowerCase();
    const matched = role.keywords.filter((k) => lower.includes(k.toLowerCase()));
    const missing = role.keywords.filter((k) => !lower.includes(k.toLowerCase()));

    const hasContact = /@|email|linkedin|github/i.test(text);
    const hasMetrics = (text.match(/\d+%|\d+x|\d+\+|\d+\s?(ms|users|k|m)/gi) || []).length;
    const hasExperience = /experience|intern|project/i.test(text);
    const hasEducation = /education|b\.tech|b\.s|m\.s|gpa|university/i.test(text);

    const keywordScore = Math.round((matched.length / role.keywords.length) * 100);
    const impactScore = Math.min(98, 45 + hasMetrics * 13);
    const formatScore = Math.min(96, 55 + (hasContact ? 15 : 0) + (hasExperience ? 15 : 0) + (hasEducation ? 11 : 0));
    const atsScore = Math.min(98, Math.round(keywordScore * 0.55 + impactScore * 0.25 + formatScore * 0.2));

    setReport({
      atsScore,
      matched,
      missing,
      sections: [
        { label: 'Keyword Alignment', score: keywordScore, note: `${matched.length}/${role.keywords.length} target terms found` },
        { label: 'Quantified Impact', score: impactScore, note: `${hasMetrics} measurable metrics detected` },
        { label: 'ATS Parse Structure', score: formatScore, note: hasContact && hasEducation ? 'Clean standard headings detected' : 'Add contact & education blocks' },
      ],
      rewrites: [
        'Lead bullets with strong action verbs ("Architected", "Accelerated", "Reduced") followed by a crisp metric.',
        missing.length > 0
          ? `Naturally incorporate missing role terms like "${missing.slice(0, 3).join('", "')}" inside your project bullets.`
          : 'Outstanding keyword coverage! Tailor your summary line to each company’s mission.',
        'Keep single-column formatting with clear section labels so automated parsers extract 100% of your timeline.',
      ],
    });

    recordModuleScore('resume', atsScore, `Resume ATS Audit (${role.label})`);
    if (atsScore >= 85) {
      setRobotState('celebrating', `Impressive! ${atsScore}% ATS compatibility for ${role.label}!`);
    } else if (atsScore >= 70) {
      setRobotState('encouraging', `Solid ${atsScore}% match! Add the missing keywords to cross 85%.`);
    } else {
      setRobotState('thinking', `Scored ${atsScore}%. Let’s inject more measurable impact & role keywords.`);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Input Workspace */}
      <div className="lg:col-span-7 glass-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-violet-500" /> Resume Content &amp; Target Role
            </h3>
            <p className="text-xs text-slate-500 dark:text-violet-300/80">
              Paste resume text, upload .txt/.md, or analyze our sample profile
            </p>
          </div>
          <label className="btn-secondary !py-1.5 !px-3 !text-xs cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Upload File
            <input type="file" accept=".txt,.md" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.entries(RESUME_ROLES).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setRoleKey(key)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                roleKey === key
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent shadow-sm'
                  : 'bg-white/60 dark:bg-white/5 border-violet-200/60 dark:border-white/10 text-slate-700 dark:text-violet-200'
              }`}
            >
              {val.label}
            </button>
          ))}
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={13}
          placeholder="Paste your resume text here…"
          className="input-glass font-mono text-xs leading-relaxed resize-y"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => {
              setText(SAMPLE_RESUME);
              setReport(null);
            }}
            className="btn-secondary !text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Load Sample
          </button>
          <button onClick={analyzeResume} disabled={!text.trim()} className="btn-primary !text-xs px-5">
            <Sparkles className="w-4 h-4" /> Analyze Resume
          </button>
        </div>
      </div>

      {/* Right Report */}
      <div className="lg:col-span-5 glass-card rounded-3xl p-5 flex flex-col justify-between">
        {!report ? (
          <div className="my-auto text-center py-12 space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/12 text-violet-600 dark:text-violet-300">
              <Wand2 className="w-7 h-7" />
            </div>
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Ready for ATS Deep Scan</h4>
            <p className="text-xs text-slate-500 dark:text-violet-300/75 max-w-xs mx-auto">
              Click “Analyze Resume” to view your keyword match score, missing terms, section audits, and AI rewrite suggestions.
            </p>
          </div>
        ) : (
          <div className="space-y-4 animate-fade-in-up">
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-violet-500/10 to-blue-500/10 border border-violet-300/40 dark:border-white/10 p-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                  ATS Match Score
                </p>
                <h4 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {report.atsScore >= 85 ? 'Interview Ready!' : report.atsScore >= 70 ? 'Almost There' : 'Needs Optimization'}
                </h4>
                <p className="text-xs text-slate-600 dark:text-violet-200/80 mt-0.5">
                  Target: {RESUME_ROLES[roleKey].label}
                </p>
              </div>
              <ProgressRing value={report.atsScore} size={86} strokeWidth={8} sublabel="ATS" />
            </div>

            {/* Section scores */}
            <div className="space-y-2.5">
              {report.sections.map((sec) => (
                <div key={sec.label}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-slate-800 dark:text-white">{sec.label}</span>
                    <span className="font-extrabold text-violet-600 dark:text-violet-300">{sec.score}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-violet-200/60 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all duration-700"
                      style={{ width: `${sec.score}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-violet-300/70 mt-0.5">{sec.note}</p>
                </div>
              ))}
            </div>

            {/* Keywords */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Matched ({report.matched.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {report.matched.map((k) => (
                  <span
                    key={k}
                    className="rounded-lg bg-emerald-500/12 border border-emerald-500/25 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
                  >
                    {k}
                  </span>
                ))}
              </div>
              {report.missing.length > 0 && (
                <>
                  <p className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5 pt-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Missing ({report.missing.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {report.missing.map((k) => (
                      <span
                        key={k}
                        className="rounded-lg bg-amber-500/12 border border-amber-500/25 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300"
                      >
                        + {k}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Rewrite Tips */}
            <div className="rounded-2xl bg-white/60 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 p-3.5 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                AI Rewrite Tips
              </p>
              {report.rewrites.map((tip, i) => (
                <p key={i} className="text-xs text-slate-700 dark:text-violet-100/85 leading-relaxed">
                  • {tip}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
