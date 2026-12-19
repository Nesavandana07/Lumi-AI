import React from 'react';
import { RobotExpression } from '../types';

export const ROBOT_META: Record<
  RobotExpression,
  { src: string; label: string; badgeClass: string; glow: string }
> = {
  idle: {
    src: '/robot/idle.png',
    label: 'Ready',
    badgeClass: 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/25',
    glow: 'from-blue-400/30 to-violet-400/30',
  },
  talking: {
    src: '/robot/talking.png',
    label: 'Speaking',
    badgeClass: 'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300 border-fuchsia-500/25',
    glow: 'from-fuchsia-400/30 to-violet-400/30',
  },
  greeting: {
    src: '/robot/greeting.png',
    label: 'Hello!',
    badgeClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/25',
    glow: 'from-sky-400/35 to-blue-400/30',
  },
  thinking: {
    src: '/robot/thinking.png',
    label: 'Thinking…',
    badgeClass: 'bg-purple-500/15 text-purple-600 dark:text-purple-300 border-purple-500/25',
    glow: 'from-purple-400/35 to-indigo-400/30',
  },
  happy: {
    src: '/robot/happy.png',
    label: 'Excited!',
    badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/25',
    glow: 'from-emerald-400/30 to-sky-400/30',
  },
  confused: {
    src: '/robot/confused.png',
    label: 'Hmm?',
    badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/25',
    glow: 'from-amber-400/30 to-violet-400/25',
  },
  encouraging: {
    src: '/robot/correct.png',
    label: 'Awesome!',
    badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/25',
    glow: 'from-emerald-400/35 to-blue-400/25',
  },
  tryagain: {
    src: '/robot/tryagain.png',
    label: 'Try Again',
    badgeClass: 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/25',
    glow: 'from-violet-400/30 to-indigo-400/30',
  },
  celebrating: {
    src: '/robot/celebration.png',
    label: 'Celebrating!',
    badgeClass: 'bg-pink-500/15 text-pink-600 dark:text-pink-300 border-pink-500/25',
    glow: 'from-pink-400/35 via-violet-400/30 to-blue-400/30',
  },
  farewell: {
    src: '/robot/farewell.png',
    label: 'See You Soon!',
    badgeClass: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/25',
    glow: 'from-indigo-400/30 to-sky-400/30',
  },
};

interface RobotCompanionProps {
  expression: RobotExpression;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showBadge?: boolean;
  animated?: boolean;
  speakingRing?: boolean;
  className?: string;
  onClick?: () => void;
}

const SIZE_MAP = {
  xs: 'w-11 h-11 rounded-2xl',
  sm: 'w-16 h-16 rounded-2xl',
  md: 'w-28 h-28 rounded-3xl',
  lg: 'w-40 h-40 rounded-[28px]',
  xl: 'w-56 h-56 sm:w-64 sm:h-64 rounded-[32px]',
};

export const RobotCompanion: React.FC<RobotCompanionProps> = ({
  expression,
  size = 'md',
  showBadge = false,
  animated = true,
  speakingRing = false,
  className = '',
  onClick,
}) => {
  const meta = ROBOT_META[expression] || ROBOT_META.idle;

  return (
    <div
      className={`relative inline-flex flex-col items-center select-none ${onClick ? 'cursor-pointer group' : ''} ${className}`}
      onClick={onClick}
    >
      {/* Ambient pulsing aura when speaking */}
      {speakingRing && (
        <span
          className={`absolute inset-0 -m-2 rounded-[36px] bg-gradient-to-tr ${meta.glow} animate-pulse-ring pointer-events-none`}
        />
      )}

      {/* Soft ambient glow backdrop */}
      <div
        className={`relative flex items-center justify-center overflow-hidden border border-white/60 dark:border-white/15 shadow-lg transition-all duration-300 ${SIZE_MAP[size]} ${
          onClick ? 'group-hover:scale-105' : ''
        } ${animated ? 'animate-float' : ''}`}
        style={{
          background: 'linear-gradient(145deg, rgba(255,255,255,0.92), rgba(237,233,254,0.88))',
        }}
      >
        <div className={`absolute inset-0 bg-gradient-to-br ${meta.glow} opacity-60 pointer-events-none`} />
        <img
          key={expression}
          src={meta.src}
          alt={`Lumi AI robot - ${meta.label}`}
          draggable={false}
          className="relative z-10 w-[94%] h-[94%] object-contain animate-scale-in drop-shadow-sm"
        />
      </div>

      {showBadge && (
        <span
          className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md transition-colors ${meta.badgeClass}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
          {meta.label}
        </span>
      )}
    </div>
  );
};
