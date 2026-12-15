import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AccessibilitySettingsPage } from './pages/AccessibilitySettingsPage';
import { ActivityLibraryPage } from './pages/ActivityLibraryPage';
import { AISettingsPage } from './pages/AISettingsPage';
import { ChildLearningProfilePage } from './pages/ChildLearningProfilePage';
import { ChildManagementPage } from './pages/ChildManagementPage';
import { ChildSessionPage } from './pages/ChildSessionPage';
import { CalmStepChildPage } from './pages/CalmStepChildPage';
import { CalmStepTherapistPage } from './pages/CalmStepTherapistPage';
import { GuidedDemoPage } from './pages/GuidedDemoPage';
import { LandingPage } from './pages/LandingPage';
import { LiveObserverPage } from './pages/LiveObserverPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ReportsPage } from './pages/ReportsPage';
import { SessionAnalyticsPage } from './pages/SessionAnalyticsPage';
import { SessionCompletePage } from './pages/SessionCompletePage';
import { SessionHistoryPage } from './pages/SessionHistoryPage';
import { SessionPlannerPage } from './pages/SessionPlannerPage';
import { SessionPreviewPage } from './pages/SessionPreviewPage';
import { TherapistDashboardPage } from './pages/TherapistDashboardPage';
import { useAccessibilityStore } from './stores/useAccessibilityStore';
import { initFirebaseServices } from './services/firebase';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  const loadAccessibility = useAccessibilityStore((s) => s.load);

  useEffect(() => {
    loadAccessibility();
    initFirebaseServices();
  }, [loadAccessibility]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<TherapistDashboardPage />} />
          <Route path="/children" element={<ChildManagementPage />} />
          <Route path="/children/:id" element={<ChildLearningProfilePage />} />
          <Route path="/planner" element={<SessionPlannerPage />} />
          <Route path="/planner/preview/:planId" element={<SessionPreviewPage />} />
          <Route path="/library" element={<ActivityLibraryPage />} />
          <Route path="/session/:sessionId" element={<ChildSessionPage />} />
          <Route path="/session/:sessionId/complete" element={<SessionCompletePage />} />
          <Route path="/observer/:sessionId" element={<LiveObserverPage />} />
          <Route path="/analytics" element={<SessionAnalyticsPage />} />
          <Route path="/sessions/:id/analytics" element={<SessionAnalyticsPage />} />
          <Route path="/history" element={<SessionHistoryPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/reports/:id" element={<ReportsPage />} />
          <Route path="/settings" element={<AccessibilitySettingsPage />} />
          <Route path="/settings/accessibility" element={<AccessibilitySettingsPage />} />
          <Route path="/settings/ai" element={<AISettingsPage />} />
          <Route path="/demo" element={<GuidedDemoPage />} />
          <Route path="/child" element={<CalmStepChildPage />} />
          <Route path="/calmstep/child" element={<CalmStepChildPage />} />
          <Route path="/therapist" element={<CalmStepTherapistPage />} />
          <Route path="/calmstep/therapist" element={<CalmStepTherapistPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;
