import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Clock,
  CheckCircle2,
  Square,
  Lightbulb,
  User,
} from 'lucide-react';
import { LIVE_ROOM_QUESTIONS } from '../data/interviewData';
import { AnswerEvaluation, RobotExpression } from '../types';
import { evaluateAnswerText, formatDuration } from '../utils/evaluators';
import { useApp } from '../context/AppContext';
import { RobotCompanion } from '../components/RobotCompanion';
import { ProgressRing } from '../components/ProgressRing';

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const AIInterviewRoomPage: React.FC = () => {
  const {
    profile,
    settings,
    updateSettings,
    roomConfig,
    setRoomConfig,
    setActivePage,
    recordModuleScore,
    speakText,
    pushToast,
  } = useApp();

  const [sessionTrack, setSessionTrack] = useState(roomConfig.track);
  const questions =
    sessionTrack === 'Mixed'
      ? LIVE_ROOM_QUESTIONS
      : LIVE_ROOM_QUESTIONS.filter((q) => q.track === sessionTrack);
  const activeQuestions = questions.length ? questions : LIVE_ROOM_QUESTIONS;

  const [qIndex, setQIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [robotExpr, setRobotExpr] = useState<RobotExpression>('talking');
  const [showTip, setShowTip] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluations, setEvaluations] = useState<Record<string, AnswerEvaluation>>({});
  const [sessionEnded, setSessionEnded] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<SpeechRecognitionInstance | null>(null);

  const currentQ = activeQuestions[qIndex] || activeQuestions[0];
  const currentEval = evaluations[currentQ.id];

  // Live timer
  useEffect(() => {
    if (sessionEnded) return;
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [sessionEnded]);

  // Speak question optionally
  useEffect(() => {
    setRobotExpr('talking');
    setShowTip(false);
    if (settings.voiceEnabled) {
      speakText(currentQ.question);
    }
  }, [currentQ.id, sessionTrack]);

  // Cleanup camera & mic on unmount
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      recRef.current?.stop();
    };
  }, []);

  const toggleCamera = async () => {
    if (cameraOn) {
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
      setCameraOn(false);
      setCameraError('');
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Webcam preview unavailable — using AI silhouette avatar.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
      setCameraError('');
      requestAnimationFrame(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      });
    } catch {
      setCameraError('Camera permission declined — futuristic avatar preview active.');
    }
  };

  const toggleMic = () => {
    if (isRecording) {
      recRef.current?.stop();
      setIsRecording(false);
      setRobotExpr('thinking');
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SR) {
      pushToast({
        title: 'Voice Transcription Unavailable',
        message: 'Type your answer below or try Chrome/Edge for live microphone capture.',
        tone: 'amber',
      });
      return;
    }

    try {
      const rec = new SR();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';
      rec.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + ' ';
        }
        setAnswer(transcript.trim());
      };
      rec.onerror = () => setIsRecording(false);
      rec.onend = () => setIsRecording(false);
      rec.start();
      recRef.current = rec;
      setIsRecording(true);
      setRobotExpr('idle');
    } catch {
      setIsRecording(false);
    }
  };

  const handleEvaluate = () => {
    if (!answer.trim()) return;
    if (isRecording) {
      recRef.current?.stop();
      setIsRecording(false);
    }
    setEvaluating(true);
    setRobotExpr('thinking');

    window.setTimeout(() => {
      const ev = evaluateAnswerText(answer, currentQ.keywords, 'interview response');
      setEvaluations((prev) => ({ ...prev, [currentQ.id]: ev }));
      setEvaluating(false);
      if (ev.overall >= 82) setRobotExpr('celebrating');
      else if (ev.overall >= 68) setRobotExpr('encouraging');
      else setRobotExpr('confused');
    }, 600);
  };

  const handleEndSession = () => {
    const scores = Object.values(evaluations).map((e) => e.overall);
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 74;
    recordModuleScore(
      sessionTrack === 'Technical' ? 'technical' : sessionTrack === 'Behavioral' ? 'behavioral' : 'hr',
      avg,
      `Live AI Interview Room (${sessionTrack})`,
    );
    setRobotExpr(avg >= 78 ? 'celebrating' : 'farewell');
    setSessionEnded(true);
  };

  if (sessionEnded) {
    const evList = Object.values(evaluations);
    const avgOverall = evList.length
      ? Math.round(evList.reduce((a, b) => a + b.overall, 0) / evList.length)
      : 74;
    const avgComm = evList.length
      ? Math.round(evList.reduce((a, b) => a + b.communication, 0) / evList.length)
      : 78;
    const avgTech = evList.length
      ? Math.round(evList.reduce((a, b) => a + b.technical, 0) / evList.length)
      : 72;

    return (
      <div className="max-w-3xl mx-auto glass-card rounded-[32px] p-8 text-center space-y-6 animate-fade-in-up">
        <RobotCompanion expression={avgOverall >= 78 ? 'celebrating' : 'encouraging'} size="lg" showBadge />
        <div>
          <span className="rounded-full bg-violet-500/12 px-3 py-1 text-xs font-bold text-violet-700 dark:text-violet-300">
            Session Summary • {formatDuration(elapsed)}
          </span>
          <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Great session, {profile.name.split(' ')[0]}!
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-violet-200/80">
            You answered {evList.length} question(s) in the {sessionTrack} AI Interview Room.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 py-2">
          <ProgressRing value={avgOverall} size={102} strokeWidth={9} sublabel="Overall" />
          <ProgressRing value={avgTech} size={90} strokeWidth={8} sublabel="Depth" />
          <ProgressRing value={avgComm} size={90} strokeWidth={8} sublabel="Clarity" />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => {
              setSessionEnded(false);
              setQIndex(0);
              setAnswer('');
              setElapsed(0);
              setEvaluations({});
              setRobotExpr('talking');
            }}
            className="btn-secondary px-5 py-3"
          >
            Start New Session
          </button>
          <button onClick={() => setActivePage('progress')} className="btn-primary px-5 py-3">
            View Full Progress <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Studio Top Bar */}
      <div className="glass-card rounded-3xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActivePage('interviews')}
            className="rounded-xl p-2 bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:bg-violet-500/20"
            aria-label="Exit studio"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <p className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
              Live AI Interview Studio
            </p>
            <p className="text-[11px] text-slate-500 dark:text-violet-300/75">
              Question {qIndex + 1} of {activeQuestions.length} • {currentQ.track} Round
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['Mixed', 'Technical', 'Behavioral', 'HR'] as const).map((tr) => (
            <button
              key={tr}
              onClick={() => {
                setSessionTrack(tr);
                setRoomConfig({ ...roomConfig, track: tr });
                setQIndex(0);
                setAnswer('');
              }}
              className={`rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                sessionTrack === tr
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                  : 'bg-white/60 dark:bg-white/5 text-slate-600 dark:text-violet-200 border border-violet-200/50 dark:border-white/10'
              }`}
            >
              {tr}
            </button>
          ))}
          <div className="flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-3 py-1.5 text-xs font-mono font-bold">
            <Clock className="w-3.5 h-3.5 text-violet-300" /> {formatDuration(elapsed)}
          </div>
        </div>
      </div>

      {/* Main Split Video Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* AI Robot Interviewer Stage */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#19103c] via-[#13183b] to-[#0f172a] border border-violet-400/25 p-6 text-white flex flex-col justify-between min-h-[380px] shadow-glow">
          <div className="pointer-events-none absolute -top-20 -left-20 h-64 w-64 rounded-full bg-violet-600/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-blue-600/30 blur-3xl" />

          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-violet-300" /> Lumi • AI Interviewer
            </span>
            <div className="flex items-center gap-1.5 h-6">
              {(robotExpr === 'talking' || evaluating) &&
                Array.from({ length: 7 }).map((_, i) => <span key={i} className="eq-bar" />)}
            </div>
          </div>

          <div className="relative z-10 my-4 flex flex-col items-center">
            <RobotCompanion
              expression={robotExpr}
              size="xl"
              speakingRing={robotExpr === 'talking' || isRecording}
              animated
              showBadge
            />
          </div>

          {/* Live Question Subtitle Card */}
          <div className="relative z-10 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 p-4 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-violet-200">
              <span>{currentQ.track} Prompt</span>
              <button
                onClick={() => setShowTip((v) => !v)}
                className="inline-flex items-center gap-1 text-sky-300 hover:text-white"
              >
                <Lightbulb className="w-3 h-3" /> {showTip ? 'Hide Tip' : 'Show Tip'}
              </button>
            </div>
            <p className="text-sm sm:text-base font-semibold leading-relaxed text-white">“{currentQ.question}”</p>
            {showTip && (
              <p className="text-xs text-sky-200/95 border-t border-white/10 pt-2">
                Tip: {currentQ.tip}
              </p>
            )}
          </div>
        </div>

        {/* Student Video Preview Stage */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-violet-950 via-slate-900 to-indigo-950 border border-violet-300/25 min-h-[250px] flex items-center justify-center">
            {cameraOn ? (
              <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover scale-x-[-1]" />
            ) : (
              <div className="text-center p-6 space-y-2">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-violet-600/40 to-blue-600/40 border border-white/20 text-white">
                  <User className="w-10 h-10" />
                </div>
                <p className="text-sm font-bold text-white">{profile.name}</p>
                <p className="text-[11px] text-violet-200/75">
                  {cameraError || 'Camera paused — toggle preview below'}
                </p>
              </div>
            )}

            <span className="absolute top-3 left-3 rounded-full bg-black/50 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white">
              {isRecording ? '● Listening…' : 'Candidate Preview'}
            </span>

            {/* Floating Studio Media Controls */}
            <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-2.5">
              <button
                onClick={toggleMic}
                className={`flex h-11 w-11 items-center justify-center rounded-full border transition shadow-lg ${
                  isRecording
                    ? 'bg-rose-500 border-rose-300 text-white animate-pulse'
                    : 'bg-white/15 backdrop-blur-md border-white/20 text-white hover:bg-violet-600'
                }`}
                title={isRecording ? 'Stop recording' : 'Start voice input'}
              >
                {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <button
                onClick={toggleCamera}
                className={`flex h-11 w-11 items-center justify-center rounded-full border transition shadow-lg ${
                  cameraOn
                    ? 'bg-violet-600 border-violet-300 text-white'
                    : 'bg-white/15 backdrop-blur-md border-white/20 text-white hover:bg-violet-600'
                }`}
                title={cameraOn ? 'Turn camera off' : 'Turn camera on'}
              >
                {cameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>
              <button
                onClick={() => updateSettings({ voiceEnabled: !settings.voiceEnabled })}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white hover:bg-violet-600 transition shadow-lg"
                title="Toggle AI voice speech"
              >
                {settings.voiceEnabled ? <Volume2 className="w-5 h-5 text-sky-300" /> : <VolumeX className="w-5 h-5" />}
              </button>
              <button
                onClick={handleEndSession}
                className="flex h-11 items-center gap-1.5 rounded-full bg-rose-600/90 hover:bg-rose-500 px-4 text-xs font-bold text-white shadow-lg transition"
              >
                <Square className="w-3.5 h-3.5 fill-current" /> End
              </button>
            </div>
          </div>

          {/* Live Answer Input & Quick Evaluation */}
          <div className="glass-card rounded-3xl p-4 space-y-3 flex-1 flex flex-col">
            <label className="text-xs font-bold text-slate-800 dark:text-white flex items-center justify-between">
              <span>Your Spoken / Typed Transcript</span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-violet-300/75">
                {answer.trim().split(/\s+/).filter(Boolean).length} words
              </span>
            </label>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={4}
              placeholder="Tap the microphone to speak live, or type your response here…"
              className="input-glass text-xs leading-relaxed flex-1"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setQIndex((i) => Math.max(0, i - 1));
                    setAnswer('');
                  }}
                  disabled={qIndex === 0}
                  className="btn-secondary !py-2 !px-3 !text-xs disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  onClick={() => {
                    if (qIndex < activeQuestions.length - 1) {
                      setQIndex((i) => i + 1);
                      setAnswer('');
                    } else {
                      handleEndSession();
                    }
                  }}
                  className="btn-secondary !py-2 !px-3 !text-xs"
                >
                  {qIndex < activeQuestions.length - 1 ? 'Next Q' : 'Finish'}
                </button>
              </div>
              <button
                onClick={handleEvaluate}
                disabled={evaluating || !answer.trim()}
                className="btn-primary !py-2 !px-4 !text-xs"
              >
                <Sparkles className="w-3.5 h-3.5" /> {evaluating ? 'Scoring…' : 'Evaluate Answer'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Evaluation Scorecard Panel */}
      {currentEval && (
        <section className="glass-card rounded-3xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center animate-fade-in-up border-violet-300/50 dark:border-violet-400/30">
          <div className="lg:col-span-3 flex items-center gap-4">
            <ProgressRing value={currentEval.overall} size={96} strokeWidth={9} sublabel="Score" />
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                Lumi Feedback
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{currentEval.verdict}</h3>
              <p className="text-xs text-slate-500 dark:text-violet-300/80">
                {currentEval.fillerCount} filler word(s)
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            {[
              ['Technical', currentEval.technical],
              ['Communication', currentEval.communication],
              ['Confidence', currentEval.confidence],
              ['Structure', currentEval.structure],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-2xl bg-white/60 dark:bg-white/5 border border-violet-200/40 dark:border-white/10 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-violet-300/75">{label}</p>
                <p className="text-xl font-extrabold gradient-text">{val}%</p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-2 text-xs">
            <p className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> What went well
            </p>
            {currentEval.strengths.map((s, i) => (
              <p key={i} className="text-slate-700 dark:text-violet-100/90">• {s}</p>
            ))}
            {currentEval.improvements.length > 0 && (
              <>
                <p className="font-bold text-amber-700 dark:text-amber-300 pt-1">Next improvement</p>
                <p className="text-slate-700 dark:text-violet-100/90">• {currentEval.improvements[0]}</p>
              </>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
