export type NavPage =
  | 'dashboard'
  | 'coding'
  | 'interviews'
  | 'interview-room'
  | 'progress'
  | 'achievements'
  | 'settings'
  | 'profile';

export type RobotExpression =
  | 'idle'
  | 'talking'
  | 'greeting'
  | 'thinking'
  | 'happy'
  | 'confused'
  | 'encouraging' // maps to correct.png (thumbs up)
  | 'tryagain'    // maps to tryagain.png (sad/try again)
  | 'celebrating' // maps to celebration.png
  | 'farewell';   // maps to farewell.png

export type ProgrammingLanguage = 'python' | 'java' | 'c' | 'cpp' | 'javascript';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type InterviewModuleId =
  | 'resume'
  | 'aptitude'
  | 'gd'
  | 'technical'
  | 'behavioral'
  | 'hr';

export type ThemeMode = 'light' | 'dark' | 'system';

export type AccentPreset = 'violet' | 'lavender' | 'blue' | 'indigo';

export interface UserProfile {
  name: string;
  email: string;
  roleGoal: string;
  university: string;
  bio: string;
  primaryLanguage: ProgrammingLanguage;
  targetCompanies: string[];
  dailyGoalMinutes: number;
  linkedin: string;
  github: string;
}

export interface AppSettings {
  theme: ThemeMode;
  accent: AccentPreset;
  companionVisible: boolean;
  companionAutoReact: boolean;
  voiceEnabled: boolean;
  speechRate: number;
  editorFontSize: number;
  editorTabSize: number;
  editorWordWrap: boolean;
  notifications: {
    dailyStreak: boolean;
    interviewTips: boolean;
    achievements: boolean;
    weeklyReport: boolean;
  };
}

export interface DailyGoal {
  id: string;
  title: string;
  subtitle: string;
  xp: number;
  completed: boolean;
  category: 'coding' | 'interview' | 'theory';
}

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  type: 'coding' | 'interview' | 'badge' | 'resume';
  score?: string;
}

export interface TestCase {
  id: string;
  label: string;
  input: string;
  expectedOutput: string;
}

export interface CodingLesson {
  id: string;
  title: string;
  topic: string;
  difficulty: Difficulty;
  duration: string;
  xp: number;
  summary: string;
  problemStatement: string;
  starterCode: Record<ProgrammingLanguage, string>;
  solutionCode: Record<ProgrammingLanguage, string>;
  expectedContains: Record<ProgrammingLanguage, string[]>;
  testCases: TestCase[];
  hints: string[];
  explanation: string;
  practiceQuestions: { q: string; a: string }[];
  complexity: { time: string; space: string };
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  category: 'Coding' | 'Interviews' | 'Streaks' | 'AI Mastery';
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  xp: number;
  unlocked: boolean;
  progress: number;
  target: number;
  icon: string;
  unlockedDate?: string;
}

export interface InterviewRoomConfig {
  track: 'Technical' | 'Behavioral' | 'HR' | 'Mixed';
  role: string;
  difficulty: Difficulty;
}

export interface AnswerEvaluation {
  overall: number;
  technical: number;
  communication: number;
  confidence: number;
  structure: number;
  strengths: string[];
  improvements: string[];
  keywordsHit: string[];
  keywordsMissed: string[];
  fillerCount: number;
  verdict: string;
}

export interface UserStats {
  xp: number;
  streak: number;
  lessonsCompleted: string[];
  codingScore: number;
  interviewReadiness: number;
  interviewsCompleted: number;
  moduleScores: Record<InterviewModuleId, number | null>;
}
