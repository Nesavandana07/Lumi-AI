import React, { useState } from 'react';
import { Send, Users, Lightbulb, Sparkles, Mic, Eye, CheckCircle2, RotateCcw } from 'lucide-react';
import { BEHAVIORAL_PROMPTS, GD_TOPICS, HR_PROMPTS, TECHNICAL_PROMPTS } from '../../data/interviewData';
import { evaluateAnswerText } from '../../utils/evaluators';
import { AnswerEvaluation } from '../../types';
import { useApp } from '../../context/AppContext';
import { ProgressRing } from '../ProgressRing';

const EvaluationCard: React.FC<{ report: AnswerEvaluation }> = ({ report }) => (
  <div className="space-y-4 animate-fade-in-up">
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-violet-500/10 to-blue-500/10 border border-violet-300/40 dark:border-white/10 p-4">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
          AI Evaluation Report
        </span>
        <h4 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">{report.verdict}</h4>
        <p className="text-xs text-slate-600 dark:text-violet-200/80">Filler words detected: {report.fillerCount}</p>
      </div>
      <ProgressRing value={report.overall} size={82} strokeWidth={8} sublabel="Total" />
    </div>

    <div className="grid grid-cols-2 gap-2.5">
      {[
        ['Depth', report.technical],
        ['Clarity', report.communication],
        ['Structure', report.structure],
        ['Confidence', report.confidence],
      ].map(([label, val]) => (
        <div key={String(label)} className="rounded-2xl bg-white/60 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 p-3">
          <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-violet-300/75">{label}</p>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white">{val}%</p>
        </div>
      ))}
    </div>

    <div className="rounded-2xl bg-emerald-500/8 border border-emerald-500/20 p-3.5 space-y-1">
      <p className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">Strengths</p>
      {report.strengths.map((s, i) => (
        <p key={i} className="text-xs text-slate-700 dark:text-emerald-100/90">• {s}</p>
      ))}
    </div>

    {report.improvements.length > 0 && (
      <div className="rounded-2xl bg-amber-500/8 border border-amber-500/25 p-3.5 space-y-1">
        <p className="text-[11px] font-bold uppercase text-amber-700 dark:text-amber-300">How to Level Up</p>
        {report.improvements.map((s, i) => (
          <p key={i} className="text-xs text-slate-700 dark:text-amber-100/90">• {s}</p>
        ))}
      </div>
    )}
  </div>
);

/* ---------------- 3. Group Discussion ---------------- */
export const GdModule: React.FC = () => {
  const { recordModuleScore, setRobotState } = useApp();
  const [topicId, setTopicId] = useState(GD_TOPICS[0].id);
  const topic = GD_TOPICS.find((t) => t.id === topicId) || GD_TOPICS[0];

  const [messages, setMessages] = useState(
    topic.peers.slice(0, 2).map((p, i) => ({ id: `init-${i}`, sender: p.name, role: p.role, text: p.message, isYou: false })),
  );
  const [input, setInput] = useState('');
  const [report, setReport] = useState<AnswerEvaluation | null>(null);

  const switchTopic = (id: string) => {
    const next = GD_TOPICS.find((t) => t.id === id) || GD_TOPICS[0];
    setTopicId(id);
    setMessages(next.peers.slice(0, 2).map((p, i) => ({ id: `t-${id}-${i}`, sender: p.name, role: p.role, text: p.message, isYou: false })));
    setReport(null);
  };

  const sendPoint = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = input.trim();
    if (!msg) return;
    setInput('');
    const yourMsg = { id: `u-${Date.now()}`, sender: 'You', role: 'Candidate', text: msg, isYou: true };
    setMessages((prev) => [...prev, yourMsg]);
    setRobotState('thinking', 'Interesting perspective! Let’s see how Rohan responds…');

    window.setTimeout(() => {
      const peer = topic.peers[messages.length % topic.peers.length];
      setMessages((prev) => [
        ...prev,
        {
          id: `p-${Date.now()}`,
          sender: peer.name,
          role: peer.role,
          text: `Building on your point — ${peer.message}`,
          isYou: false,
        },
      ]);
      setRobotState('happy', 'Great turn-taking! Try acknowledging a peer before adding data.');
    }, 650);
  };

  const finishGd = () => {
    const userText = messages.filter((m) => m.isYou).map((m) => m.text).join(' ');
    const ev = evaluateAnswerText(
      userText || 'Balanced perspective listening to teammates',
      ['agree', 'however', 'example', 'data', 'team', 'risk', 'balance', 'impact'],
      'GD contribution',
    );
    setReport(ev);
    recordModuleScore('gd', ev.overall, `Group Discussion: ${topic.title}`);
    setRobotState(ev.overall >= 75 ? 'celebrating' : 'encouraging', `GD session wrapped at ${ev.overall}/100!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 glass-card rounded-3xl p-5 flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {GD_TOPICS.map((t) => (
            <button
              key={t.id}
              onClick={() => switchTopic(t.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                t.id === topicId
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent'
                  : 'bg-white/60 dark:bg-white/5 border-violet-200/50 dark:border-white/10 text-slate-700 dark:text-violet-200'
              }`}
            >
              {t.title.split(' ').slice(0, 4).join(' ')}…
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-violet-500/8 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 p-3.5">
          <p className="text-xs font-extrabold text-slate-900 dark:text-white">{topic.title}</p>
          <p className="text-[11px] text-slate-600 dark:text-violet-200/80 mt-0.5">{topic.context}</p>
        </div>

        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl p-3.5 border text-xs leading-relaxed ${
                m.isYou
                  ? 'ml-8 bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent'
                  : 'mr-8 bg-white/70 dark:bg-white/5 border-violet-200/50 dark:border-white/10 text-slate-700 dark:text-violet-100'
              }`}
            >
              <p className={`text-[10px] font-bold mb-1 ${m.isYou ? 'text-violet-100' : 'text-violet-600 dark:text-violet-300'}`}>
                {m.sender} • {m.role}
              </p>
              <p>{m.text}</p>
            </div>
          ))}
        </div>

        <form onSubmit={sendPoint} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Share your perspective respectfully with evidence…"
            className="input-glass flex-1 text-xs"
          />
          <button type="submit" className="btn-primary !px-4 !text-xs">
            <Send className="w-3.5 h-3.5" /> Speak
          </button>
        </form>

        <div className="flex justify-end">
          <button onClick={finishGd} className="btn-secondary !text-xs">
            End GD &amp; Evaluate Performance
          </button>
        </div>
      </div>

      <div className="lg:col-span-5 glass-card rounded-3xl p-5">
        {report ? (
          <EvaluationCard report={report} />
        ) : (
          <div className="py-12 text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/12 text-purple-600 dark:text-purple-300">
              <Users className="w-7 h-7" />
            </div>
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Live Peer Panel Ready</h4>
            <p className="text-xs text-slate-500 dark:text-violet-300/75 max-w-xs mx-auto">
              Contribute 2–3 structured points (agree/contrast + example), then click “End GD &amp; Evaluate” for your report.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- 4. Technical Interview Drill ---------------- */
export const TechnicalModule: React.FC = () => {
  const { recordModuleScore, launchInterviewRoom, setRobotState } = useApp();
  const [selectedId, setSelectedId] = useState(TECHNICAL_PROMPTS[0].id);
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [showIdeal, setShowIdeal] = useState(false);
  const [report, setReport] = useState<AnswerEvaluation | null>(null);

  const prompt = TECHNICAL_PROMPTS.find((p) => p.id === selectedId) || TECHNICAL_PROMPTS[0];

  const handleEvaluate = () => {
    const ev = evaluateAnswerText(answer, prompt.keywords, 'technical explanation');
    setReport(ev);
    recordModuleScore('technical', ev.overall, `Technical Drill: ${prompt.topic}`);
    setRobotState(ev.overall >= 78 ? 'celebrating' : 'encouraging', `Technical score: ${ev.overall}/100 (${ev.verdict}).`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 glass-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {TECHNICAL_PROMPTS.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setSelectedId(p.id);
                setAnswer('');
                setShowHint(false);
                setShowIdeal(false);
                setReport(null);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                p.id === selectedId
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-transparent'
                  : 'bg-white/60 dark:bg-white/5 border-violet-200/50 dark:border-white/10 text-slate-700 dark:text-violet-200'
              }`}
            >
              {p.topic}
            </button>
          ))}
        </div>

        <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-snug">{prompt.question}</h3>

        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={7}
          placeholder="Outline architecture, tradeoffs, complexity, and edge cases…"
          className="input-glass text-xs leading-relaxed"
        />

        {showHint && (
          <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-3 text-xs text-amber-800 dark:text-amber-200">
            <strong>Lumi Hint:</strong> {prompt.hint}
          </div>
        )}
        {showIdeal && (
          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3 text-xs text-slate-700 dark:text-emerald-100 leading-relaxed">
            <strong>Benchmark Answer:</strong> {prompt.idealAnswer}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setShowHint((v) => !v)} className="btn-secondary !py-1.5 !px-3 !text-xs">
              <Lightbulb className="w-3.5 h-3.5" /> Hint
            </button>
            <button onClick={() => setShowIdeal((v) => !v)} className="btn-secondary !py-1.5 !px-3 !text-xs">
              <Eye className="w-3.5 h-3.5" /> Ideal Answer
            </button>
            <button
              onClick={() => launchInterviewRoom({ track: 'Technical' })}
              className="btn-secondary !py-1.5 !px-3 !text-xs"
            >
              <Mic className="w-3.5 h-3.5" /> Voice Mode
            </button>
          </div>
          <button onClick={handleEvaluate} disabled={!answer.trim()} className="btn-primary !text-xs">
            <Sparkles className="w-3.5 h-3.5" /> Evaluate Answer
          </button>
        </div>
      </div>

      <div className="lg:col-span-5 glass-card rounded-3xl p-5">
        {report ? (
          <EvaluationCard report={report} />
        ) : (
          <div className="py-12 text-center space-y-2">
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">Technical Rubric Active</p>
            <p className="text-xs text-slate-500 dark:text-violet-300/75 max-w-xs mx-auto">
              Lumi scans your response for CS depth, tradeoffs, core concepts, and clarity.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- 5. Behavioral STAR Trainer ---------------- */
export const BehavioralModule: React.FC = () => {
  const { recordModuleScore, setRobotState } = useApp();
  const [promptId, setPromptId] = useState(BEHAVIORAL_PROMPTS[0].id);
  const [star, setStar] = useState({ s: '', t: '', a: '', r: '' });
  const [report, setReport] = useState<AnswerEvaluation | null>(null);

  const prompt = BEHAVIORAL_PROMPTS.find((p) => p.id === promptId) || BEHAVIORAL_PROMPTS[0];
  const filledCount = Object.values(star).filter((v) => v.trim().length >= 12).length;

  const evaluateStar = () => {
    const combined = `Situation: ${star.s}. Task: ${star.t}. Action: ${star.a}. Result: ${star.r}`;
    const ev = evaluateAnswerText(
      combined,
      ['situation', 'team', 'action', 'decided', 'result', 'learned', 'impact', 'percent'],
      'STAR story',
    );
    const boosted = { ...ev, structure: Math.min(98, 40 + filledCount * 14) };
    boosted.overall = Math.round(boosted.technical * 0.25 + boosted.communication * 0.25 + boosted.structure * 0.3 + boosted.confidence * 0.2);
    setReport(boosted);
    recordModuleScore('behavioral', boosted.overall, `Behavioral STAR: ${prompt.title}`);
    setRobotState(boosted.overall >= 78 ? 'celebrating' : 'encouraging', `STAR story scored ${boosted.overall}/100!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 glass-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {BEHAVIORAL_PROMPTS.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setPromptId(p.id);
                setStar({ s: '', t: '', a: '', r: '' });
                setReport(null);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                p.id === promptId
                  ? 'bg-gradient-to-r from-violet-600 to-purple-500 text-white border-transparent'
                  : 'bg-white/60 dark:bg-white/5 border-violet-200/50 dark:border-white/10 text-slate-700 dark:text-violet-200'
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>

        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
            {prompt.competency}
          </span>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">{prompt.prompt}</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            ['s', 'S — Situation', 'Set the scene concisely…'],
            ['t', 'T — Task', 'What was your specific goal or challenge?'],
            ['a', 'A — Action', 'Steps YOU took (use “I”, not just “we”)…'],
            ['r', 'R — Result', 'Quantify the outcome & what you learned…'],
          ].map(([key, label, ph]) => (
            <div key={key} className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-violet-200 flex items-center gap-1.5">
                {star[key as keyof typeof star].trim().length >= 12 && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                )}
                {label}
              </label>
              <textarea
                rows={3}
                value={star[key as keyof typeof star]}
                onChange={(e) => setStar((prev) => ({ ...prev, [key]: e.target.value }))}
                placeholder={ph}
                className="input-glass text-xs"
              />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex-1">
            <p className="text-[11px] font-bold text-slate-600 dark:text-violet-300 mb-1">
              STAR Completeness: {filledCount}/4 blocks
            </p>
            <div className="h-2 rounded-full bg-violet-200/60 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all duration-500"
                style={{ width: `${filledCount * 25}%` }}
              />
            </div>
          </div>
          <button onClick={evaluateStar} disabled={filledCount === 0} className="btn-primary !text-xs">
            <Sparkles className="w-3.5 h-3.5" /> Score Story
          </button>
        </div>
      </div>

      <div className="lg:col-span-5 glass-card rounded-3xl p-5">
        {report ? (
          <EvaluationCard report={report} />
        ) : (
          <div className="py-12 text-center space-y-2">
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">STAR Story Builder</p>
            <p className="text-xs text-slate-500 dark:text-violet-300/75 max-w-xs mx-auto">
              Complete all four STAR quadrants to craft an executive-grade behavioral story.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- 6. HR Interview ---------------- */
export const HrModule: React.FC = () => {
  const { recordModuleScore, launchInterviewRoom, setRobotState } = useApp();
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [showSample, setShowSample] = useState(false);
  const [report, setReport] = useState<AnswerEvaluation | null>(null);

  const prompt = HR_PROMPTS[idx];

  const handleAnalyze = () => {
    const ev = evaluateAnswerText(answer, prompt.targetKeywords, 'HR answer');
    setReport(ev);
    recordModuleScore('hr', ev.overall, 'HR & Culture Fit Round');
    setRobotState(ev.overall >= 78 ? 'happy' : 'encouraging', `HR round scored ${ev.overall}/100! Warm, crisp tone matters most.`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 glass-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {HR_PROMPTS.map((p, i) => (
            <button
              key={p.id}
              onClick={() => {
                setIdx(i);
                setAnswer('');
                setShowSample(false);
                setReport(null);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                i === idx
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white border-transparent'
                  : 'bg-white/60 dark:bg-white/5 border-violet-200/50 dark:border-white/10 text-slate-700 dark:text-violet-200'
              }`}
            >
              Prompt {i + 1}
            </button>
          ))}
        </div>

        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{prompt.question}</h3>
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={7}
          placeholder="Practice a natural 60–90 second answer. Lumi checks filler words & warmth…"
          className="input-glass text-xs leading-relaxed"
        />

        {showSample && (
          <div className="rounded-2xl bg-blue-500/8 border border-blue-500/25 p-3.5 text-xs text-slate-700 dark:text-blue-100 leading-relaxed">
            <strong>Polished Benchmark Script:</strong> “{prompt.sample}”
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <button onClick={() => setShowSample((v) => !v)} className="btn-secondary !py-1.5 !px-3 !text-xs">
              <Eye className="w-3.5 h-3.5" /> {showSample ? 'Hide Sample' : 'View Sample'}
            </button>
            <button onClick={() => setAnswer('')} className="btn-secondary !py-1.5 !px-3 !text-xs">
              <RotateCcw className="w-3.5 h-3.5" /> Clear
            </button>
            <button onClick={() => launchInterviewRoom({ track: 'HR' })} className="btn-secondary !py-1.5 !px-3 !text-xs">
              <Mic className="w-3.5 h-3.5" /> Live Studio
            </button>
          </div>
          <button onClick={handleAnalyze} disabled={!answer.trim()} className="btn-primary !text-xs">
            <Sparkles className="w-3.5 h-3.5" /> Analyze Tone &amp; Fit
          </button>
        </div>
      </div>

      <div className="lg:col-span-5 glass-card rounded-3xl p-5">
        {report ? (
          <EvaluationCard report={report} />
        ) : (
          <div className="py-12 text-center space-y-2">
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">Confidence &amp; Tone Analyzer</p>
            <p className="text-xs text-slate-500 dark:text-violet-300/75 max-w-xs mx-auto">
              Detects filler words, clarity, positivity, and alignment with HR evaluation rubrics.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
