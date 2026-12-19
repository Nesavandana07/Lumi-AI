import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AchievementBadge,
  ActivityItem,
  AppSettings,
  DailyGoal,
  InterviewModuleId,
  InterviewRoomConfig,
  NavPage,
  RobotExpression,
  UserProfile,
  UserStats,
} from '../types';
import { INITIAL_ACHIEVEMENTS, INITIAL_ACTIVITIES, INITIAL_DAILY_GOALS } from '../data/progressData';

const DEFAULT_PROFILE: UserProfile = {
  name: 'Aarav Sharma',
  email: 'aarav.sharma@lumi.ai',
  roleGoal: 'Full Stack & AI Engineer',
  university: 'National Institute of Technology',
  bio: 'Passionate about building crisp SaaS products, mastering algorithms, and acing technical interviews with Lumi.',
  primaryLanguage: 'python',
  targetCompanies: ['Google', 'Microsoft', 'Stripe', 'Linear'],
  dailyGoalMinutes: 60,
  linkedin: 'linkedin.com/in/aaravsharma',
  github: 'github.com/aaravdev',
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  accent: 'violet',
  companionVisible: true,
  companionAutoReact: true,
  voiceEnabled: false,
  speechRate: 1.0,
  editorFontSize: 14,
  editorTabSize: 2,
  editorWordWrap: true,
  notifications: {
    dailyStreak: true,
    interviewTips: true,
    achievements: true,
    weeklyReport: true,
  },
};

const DEFAULT_STATS: UserStats = {
  xp: 3450,
  streak: 9,
  lessonsCompleted: ['two-sum'],
  codingScore: 86,
  interviewReadiness: 79,
  interviewsCompleted: 7,
  moduleScores: {
    resume: 83,
    aptitude: null,
    gd: null,
    technical: 78,
    behavioral: null,
    hr: 88,
  },
};

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  tone: 'violet' | 'blue' | 'green' | 'amber';
}

interface AppContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  activeInterviewModule: InterviewModuleId | null;
  setActiveInterviewModule: (mod: InterviewModuleId | null) => void;
  roomConfig: InterviewRoomConfig;
  setRoomConfig: (cfg: InterviewRoomConfig) => void;
  launchInterviewRoom: (cfg?: Partial<InterviewRoomConfig>) => void;

  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleDarkMode: () => void;
  isDark: boolean;

  stats: UserStats;
  addXp: (amount: number, reason?: string) => void;
  completeLesson: (lessonId: string, lessonTitle: string, xp: number, lang: string) => void;
  recordModuleScore: (moduleId: InterviewModuleId, score: number, label: string) => void;

  dailyGoals: DailyGoal[];
  toggleDailyGoal: (id: string) => void;
  activities: ActivityItem[];
  logActivity: (item: Omit<ActivityItem, 'id' | 'time'>) => void;
  achievements: AchievementBadge[];
  unlockAchievement: (id: string) => void;

  robotExpression: RobotExpression;
  robotMessage: string;
  setRobotState: (expression: RobotExpression, message?: string) => void;
  speakText: (text: string) => void;

  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePageState] = useState<NavPage>('dashboard');
  const [activeInterviewModule, setActiveInterviewModule] = useState<InterviewModuleId | null>(null);
  const [roomConfig, setRoomConfig] = useState<InterviewRoomConfig>({
    track: 'Mixed',
    role: 'Full Stack Engineer',
    difficulty: 'Intermediate',
  });

  const [profile, setProfile] = useState<UserProfile>(() => loadLS('sf_profile_v1', DEFAULT_PROFILE));
  const [settings, setSettings] = useState<AppSettings>(() => loadLS('sf_settings_v1', DEFAULT_SETTINGS));
  const [stats, setStats] = useState<UserStats>(() => loadLS('sf_stats_v1', DEFAULT_STATS));
  const [dailyGoals, setDailyGoals] = useState<DailyGoal[]>(() => loadLS('sf_goals_v1', INITIAL_DAILY_GOALS));
  const [activities, setActivities] = useState<ActivityItem[]>(() => loadLS('sf_activities_v1', INITIAL_ACTIVITIES));
  const [achievements, setAchievements] = useState<AchievementBadge[]>(() =>
    loadLS('sf_achievements_v1', INITIAL_ACHIEVEMENTS),
  );

  const [robotExpression, setRobotExpression] = useState<RobotExpression>('greeting');
  const [robotMessage, setRobotMessage] = useState<string>(
    `Hey ${DEFAULT_PROFILE.name.split(' ')[0]}! Ready to sharpen your code and ace interviews today?`,
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isDark, setIsDark] = useState(false);

  // Persist to localStorage
  useEffect(() => localStorage.setItem('sf_profile_v1', JSON.stringify(profile)), [profile]);
  useEffect(() => localStorage.setItem('sf_settings_v1', JSON.stringify(settings)), [settings]);
  useEffect(() => localStorage.setItem('sf_stats_v1', JSON.stringify(stats)), [stats]);
  useEffect(() => localStorage.setItem('sf_goals_v1', JSON.stringify(dailyGoals)), [dailyGoals]);
  useEffect(() => localStorage.setItem('sf_activities_v1', JSON.stringify(activities)), [activities]);
  useEffect(() => localStorage.setItem('sf_achievements_v1', JSON.stringify(achievements)), [achievements]);

  // Apply theme & accent
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const darkPref =
        settings.theme === 'dark' ||
        (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      root.classList.toggle('dark', darkPref);
      root.setAttribute('data-accent', settings.accent);
      setIsDark(darkPref);
    };
    apply();
    if (settings.theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [settings.theme, settings.accent]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    [],
  );

  const setRobotState = useCallback(
    (expression: RobotExpression, message?: string) => {
      if (!settings.companionAutoReact && expression !== 'idle') {
        if (message) setRobotMessage(message);
        return;
      }
      setRobotExpression(expression);
      if (message) setRobotMessage(message);
    },
    [settings.companionAutoReact],
  );

  const speakText = useCallback(
    (text: string) => {
      if (!settings.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = settings.speechRate;
        utter.pitch = 1.05;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore synthesis restrictions gracefully
      }
    },
    [settings.voiceEnabled, settings.speechRate],
  );

  const setActivePage = useCallback(
    (page: NavPage) => {
      setActivePageState(page);
      if (page !== 'interviews') setActiveInterviewModule(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      const first = profile.name.split(' ')[0];
      const reactions: Record<NavPage, [RobotExpression, string]> = {
        dashboard: ['greeting', `Welcome back, ${first}! Your streak is shining at ${stats.streak} days.`],
        coding: ['happy', 'Pick a language and let’s craft clean, blazing-fast code!'],
        interviews: ['talking', 'Choose any of the 6 interview labs — I’ll coach you live.'],
        'interview-room': ['talking', 'Deep breath! Welcome to the AI Interview Room. I’m listening.'],
        progress: ['thinking', 'Let’s analyze your skill trajectory and pinpoint high-ROI wins.'],
        achievements: ['celebrating', 'Look at those badges! Every session brings you closer to Legendary.'],
        settings: ['idle', 'Tune Lumi AI until it feels completely yours.'],
        profile: ['happy', 'Keep your career profile sharp so your target roles match seamlessly!'],
      };
      const [expr, msg] = reactions[page];
      setRobotState(expr, msg);
    },
    [profile.name, stats.streak, setRobotState],
  );

  const launchInterviewRoom = useCallback(
    (cfg?: Partial<InterviewRoomConfig>) => {
      if (cfg) setRoomConfig((prev) => ({ ...prev, ...cfg }));
      setActivePageState('interview-room');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setRobotState('talking', 'AI Interview Room ready! Press the mic or type when you’re set.');
    },
    [setRobotState],
  );

  const logActivity = useCallback((item: Omit<ActivityItem, 'id' | 'time'>) => {
    setActivities((prev) => [
      { ...item, id: `act-${Date.now()}`, time: 'Just now' },
      ...prev.slice(0, 11),
    ]);
  }, []);

  const unlockAchievement = useCallback(
    (id: string) => {
      setAchievements((prev) => {
        const target = prev.find((b) => b.id === id);
        if (!target || target.unlocked) return prev;
        pushToast({
          title: `Badge Unlocked: ${target.title}`,
          message: `${target.description} (+${target.xp} XP)`,
          tone: 'amber',
        });
        setRobotState('celebrating', `WOOHOO! You unlocked the "${target.title}" badge!`);
        return prev.map((b) =>
          b.id === id
            ? { ...b, unlocked: true, progress: b.target, unlockedDate: 'Today' }
            : b,
        );
      });
    },
    [pushToast, setRobotState],
  );

  const addXp = useCallback(
    (amount: number, reason?: string) => {
      setStats((prev) => ({ ...prev, xp: prev.xp + amount }));
      if (reason) {
        pushToast({ title: `+${amount} XP earned`, message: reason, tone: 'violet' });
      }
    },
    [pushToast],
  );

  const completeLesson = useCallback(
    (lessonId: string, lessonTitle: string, xp: number, lang: string) => {
      setStats((prev) => {
        const already = prev.lessonsCompleted.includes(lessonId);
        const lessonsCompleted = already ? prev.lessonsCompleted : [...prev.lessonsCompleted, lessonId];
        return {
          ...prev,
          xp: prev.xp + (already ? 20 : xp),
          codingScore: Math.min(99, prev.codingScore + (already ? 0 : 2)),
          lessonsCompleted,
        };
      });
      logActivity({
        title: `Completed ${lessonTitle}`,
        detail: `${lang.toUpperCase()} • All test cases passed`,
        type: 'coding',
        score: '100%',
      });
      pushToast({ title: 'Solution Accepted!', message: `${lessonTitle} passed all test cases (+${xp} XP)`, tone: 'green' });
      setRobotState('celebrating', `Crushed it! ${lessonTitle} passed every single test case!`);
    },
    [logActivity, pushToast, setRobotState],
  );

  const recordModuleScore = useCallback(
    (moduleId: InterviewModuleId, score: number, label: string) => {
      setStats((prev) => {
        const nextScores = { ...prev.moduleScores, [moduleId]: score };
        const vals = Object.values(nextScores).filter((v): v is number => v !== null);
        const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : prev.interviewReadiness;
        return {
          ...prev,
          xp: prev.xp + 75,
          interviewsCompleted: prev.interviewsCompleted + 1,
          interviewReadiness: Math.min(99, Math.max(prev.interviewReadiness, avg)),
          moduleScores: nextScores,
        };
      });
      logActivity({
        title: label,
        detail: `Scored ${score}/100 in Interview Practice`,
        type: moduleId === 'resume' ? 'resume' : 'interview',
        score: `${score}%`,
      });
      if (moduleId === 'resume' && score >= 85) {
        unlockAchievement('b5');
      }
      if (score >= 85) {
        unlockAchievement('b4');
      }
    },
    [logActivity, unlockAchievement],
  );

  const toggleDailyGoal = useCallback(
    (id: string) => {
      setDailyGoals((prev) =>
        prev.map((g) => {
          if (g.id !== id) return g;
          const next = !g.completed;
          if (next) {
            setStats((s) => ({ ...s, xp: s.xp + g.xp }));
            setRobotState('celebrating', `Goal complete: "${g.title}" (+${g.xp} XP)! Keep that momentum!`);
            pushToast({ title: 'Daily Goal Completed!', message: `${g.title} (+${g.xp} XP)`, tone: 'green' });
          } else {
            setStats((s) => ({ ...s, xp: Math.max(0, s.xp - g.xp) }));
            setRobotState('idle', 'Goal unchecked — ready whenever you want to tackle it.');
          }
          return { ...g, completed: next };
        }),
      );
    },
    [pushToast, setRobotState],
  );

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setProfile((prev) => ({ ...prev, ...patch }));
      setRobotState('happy', 'Profile updated! I’ve personalized your dashboard recommendations.');
      pushToast({ title: 'Profile Saved', message: 'Your preferences are synced locally.', tone: 'blue' });
    },
    [pushToast, setRobotState],
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setSettings((prev) => {
      const next: 'light' | 'dark' = isDark ? 'light' : 'dark';
      return { ...prev, theme: next };
    });
    setRobotState('happy', isDark ? 'Lavender daylight mode activated!' : 'Sleek dark mode activated!');
  }, [isDark, setRobotState]);

  const resetAllData = useCallback(() => {
    ['sf_profile_v1', 'sf_settings_v1', 'sf_stats_v1', 'sf_goals_v1', 'sf_activities_v1', 'sf_achievements_v1'].forEach(
      (k) => localStorage.removeItem(k),
    );
    setProfile(DEFAULT_PROFILE);
    setSettings(DEFAULT_SETTINGS);
    setStats(DEFAULT_STATS);
    setDailyGoals(INITIAL_DAILY_GOALS);
    setActivities(INITIAL_ACTIVITIES);
    setAchievements(INITIAL_ACHIEVEMENTS);
    setRobotState('farewell', 'Fresh start ready! Whenever you’re set, let’s forge ahead.');
    pushToast({ title: 'Workspace Reset', message: 'Demo progress restored to defaults.', tone: 'blue' });
  }, [pushToast, setRobotState]);

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        activeInterviewModule,
        setActiveInterviewModule,
        roomConfig,
        setRoomConfig,
        launchInterviewRoom,
        profile,
        updateProfile,
        settings,
        updateSettings,
        toggleDarkMode,
        isDark,
        stats,
        addXp,
        completeLesson,
        recordModuleScore,
        dailyGoals,
        toggleDailyGoal,
        activities,
        logActivity,
        achievements,
        unlockAchievement,
        robotExpression,
        robotMessage,
        setRobotState,
        speakText,
        toasts,
        dismissToast,
        pushToast,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
