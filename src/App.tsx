import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { FloatingCompanion } from './components/FloatingCompanion';
import { ToastHost } from './components/ToastHost';
import { DashboardPage } from './pages/DashboardPage';
import { LearnCodingPage } from './pages/LearnCodingPage';
import { InterviewPracticePage } from './pages/InterviewPracticePage';
import { AIInterviewRoomPage } from './pages/AIInterviewRoomPage';
import { ProgressPage } from './pages/ProgressPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ProfilePage } from './pages/ProfilePage';

const PageRouter: React.FC = () => {
  const { activePage } = useApp();

  switch (activePage) {
    case 'dashboard':
      return <DashboardPage />;
    case 'coding':
      return <LearnCodingPage />;
    case 'interviews':
      return <InterviewPracticePage />;
    case 'interview-room':
      return <AIInterviewRoomPage />;
    case 'progress':
      return <ProgressPage />;
    case 'achievements':
      return <AchievementsPage />;
    case 'settings':
      return <SettingsPage />;
    case 'profile':
      return <ProfilePage />;
    default:
      return <DashboardPage />;
  }
};

export function App() {
  return (
    <AppProvider>
      <AppShell>
        <PageRouter />
      </AppShell>
      <FloatingCompanion />
      <ToastHost />
    </AppProvider>
  );
}

export default App;
