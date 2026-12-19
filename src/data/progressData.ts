import { AchievementBadge, ActivityItem, DailyGoal } from '../types';

export const INITIAL_DAILY_GOALS: DailyGoal[] = [
  {
    id: 'g1',
    title: 'Solve 1 coding challenge',
    subtitle: 'Arrays, Strings, or Dynamic Programming',
    xp: 80,
    completed: true,
    category: 'coding',
  },
  {
    id: 'g2',
    title: 'Run an ATS Resume check',
    subtitle: 'Target score above 85% for Full Stack',
    xp: 60,
    completed: false,
    category: 'interview',
  },
  {
    id: 'g3',
    title: 'Practice 2 live AI interview questions',
    subtitle: 'Use voice or text in the AI Interview Room',
    xp: 100,
    completed: false,
    category: 'interview',
  },
  {
    id: 'g4',
    title: 'Review Sliding Window complexity notes',
    subtitle: '5-minute concept refresh with Lumi',
    xp: 40,
    completed: false,
    category: 'theory',
  },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'a1',
    title: 'Completed Two Sum Lookup',
    detail: 'Python • O(n) Hash Map solution passed 3/3 tests',
    time: '25 mins ago',
    type: 'coding',
    score: '100%',
  },
  {
    id: 'a2',
    title: 'HR Mock Interview Report',
    detail: 'Tone clarity improved by +12% since last run',
    time: '3 hours ago',
    type: 'interview',
    score: '88/100',
  },
  {
    id: 'a3',
    title: 'Unlocked Streak Ignition Badge',
    detail: 'Maintained a 7-day focused learning streak',
    time: 'Yesterday',
    type: 'badge',
    score: '+150 XP',
  },
  {
    id: 'a4',
    title: 'Resume Screening Audit',
    detail: 'Full Stack profile • 10/12 target keywords matched',
    time: '2 days ago',
    type: 'resume',
    score: '83%',
  },
];

export const WEEKLY_PROGRESS_DATA = [
  { day: 'Mon', coding: 68, interview: 62, minutes: 45 },
  { day: 'Tue', coding: 74, interview: 66, minutes: 60 },
  { day: 'Wed', coding: 71, interview: 72, minutes: 52 },
  { day: 'Thu', coding: 82, interview: 76, minutes: 78 },
  { day: 'Fri', coding: 86, interview: 80, minutes: 85 },
  { day: 'Sat', coding: 89, interview: 84, minutes: 94 },
  { day: 'Sun', coding: 92, interview: 87, minutes: 70 },
];

export const SKILL_RADAR_DATA = [
  { skill: 'Algorithms', score: 86, target: 92 },
  { skill: 'Code Quality', score: 90, target: 90 },
  { skill: 'System Design', score: 68, target: 85 },
  { skill: 'Communication', score: 84, target: 90 },
  { skill: 'Behavioral', score: 78, target: 88 },
  { skill: 'DBMS & SQL', score: 72, target: 85 },
];

export const LANGUAGE_PROFICIENCY = [
  { name: 'Python', score: 91, lessons: 18, color: '#7c3aed' },
  { name: 'JavaScript', score: 86, lessons: 15, color: '#4f46e5' },
  { name: 'Java', score: 74, lessons: 11, color: '#2563eb' },
  { name: 'C++', score: 69, lessons: 9, color: '#8b5cf6' },
  { name: 'C', score: 62, lessons: 7, color: '#38bdf8' },
];

export const WEAK_AREAS = [
  {
    id: 'w1',
    area: 'Dynamic Programming & Memoization',
    accuracy: 58,
    impact: 'High',
    recommendation: 'Complete Coin Change & practice bottom-up state transitions.',
    ctaPage: 'coding' as const,
  },
  {
    id: 'w2',
    area: 'System Design Scalability Tradeoffs',
    accuracy: 64,
    impact: 'High',
    recommendation: 'Drill the URL Shortener prompt focusing on Redis & sharding.',
    ctaPage: 'interviews' as const,
  },
  {
    id: 'w3',
    area: 'Behavioral STAR Quantification',
    accuracy: 71,
    impact: 'Medium',
    recommendation: 'Add measurable metrics (% latency, users, revenue) in your Result block.',
    ctaPage: 'interviews' as const,
  },
];

export const INITIAL_ACHIEVEMENTS: AchievementBadge[] = [
  {
    id: 'b1',
    title: 'First Spark',
    description: 'Complete your first coding challenge inside Lumi AI.',
    category: 'Coding',
    rarity: 'Common',
    xp: 50,
    unlocked: true,
    progress: 1,
    target: 1,
    icon: 'zap',
    unlockedDate: 'Dec 12, 2026',
  },
  {
    id: 'b2',
    title: 'Polyglot Coder',
    description: 'Run solutions across 3 different programming languages.',
    category: 'Coding',
    rarity: 'Rare',
    xp: 120,
    unlocked: true,
    progress: 3,
    target: 3,
    icon: 'code',
    unlockedDate: 'Dec 15, 2026',
  },
  {
    id: 'b3',
    title: 'Streak Ignition',
    description: 'Keep a 7-day consistent learning streak alive.',
    category: 'Streaks',
    rarity: 'Rare',
    xp: 150,
    unlocked: true,
    progress: 7,
    target: 7,
    icon: 'flame',
    unlockedDate: 'Dec 18, 2026',
  },
  {
    id: 'b4',
    title: 'Interview Ace',
    description: 'Score 85% or higher in any AI Interview Room evaluation.',
    category: 'Interviews',
    rarity: 'Epic',
    xp: 250,
    unlocked: false,
    progress: 0,
    target: 1,
    icon: 'mic',
  },
  {
    id: 'b5',
    title: 'ATS Optimizer',
    description: 'Achieve an 85%+ ATS resume match score.',
    category: 'Interviews',
    rarity: 'Rare',
    xp: 140,
    unlocked: false,
    progress: 83,
    target: 85,
    icon: 'file',
  },
  {
    id: 'b6',
    title: 'DP Grandmaster',
    description: 'Complete all Advanced coding modules with 100% pass rate.',
    category: 'Coding',
    rarity: 'Legendary',
    xp: 400,
    unlocked: false,
    progress: 1,
    target: 2,
    icon: 'trophy',
  },
  {
    id: 'b7',
    title: 'Lumi Bestie',
    description: 'Ask the AI Tutor for hints, explanations, or debugging 10 times.',
    category: 'AI Mastery',
    rarity: 'Common',
    xp: 90,
    unlocked: true,
    progress: 10,
    target: 10,
    icon: 'sparkles',
    unlockedDate: 'Dec 17, 2026',
  },
  {
    id: 'b8',
    title: 'Unstoppable 30',
    description: 'Reach a 30-day learning streak across coding & interviews.',
    category: 'Streaks',
    rarity: 'Legendary',
    xp: 500,
    unlocked: false,
    progress: 9,
    target: 30,
    icon: 'crown',
  },
];

export const LEADERBOARD_PEERS = [
  { rank: 1, name: 'Ananya Verma', role: 'ML Track', xp: 4820, streak: 21, isYou: false },
  { rank: 2, name: 'Kabir Mehta', role: 'Backend SDE', xp: 4390, streak: 16, isYou: false },
  { rank: 3, name: 'You', role: 'Full Stack Track', xp: 3450, streak: 9, isYou: true },
  { rank: 4, name: 'Sneha Nair', role: 'Frontend Lead', xp: 3180, streak: 12, isYou: false },
  { rank: 5, name: 'Dev Patel', role: 'Systems Track', xp: 2940, streak: 6, isYou: false },
];

export const HEATMAP_WEEKS = Array.from({ length: 14 }, (_, w) =>
  Array.from({ length: 7 }, (_, d) => {
    const seed = (w * 7 + d * 13 + 5) % 11;
    if (w === 13 && d > 4) return 0;
    if (seed < 2) return 0;
    if (seed < 5) return 1;
    if (seed < 8) return 2;
    if (seed < 10) return 3;
    return 4;
  }),
);
