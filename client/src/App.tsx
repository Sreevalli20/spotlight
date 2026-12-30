import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppProvider } from './context/AppContext';
import DashboardLayout from './layouts/DashboardLayout';
import AchievementsPage from './pages/AchievementsPage';
import CareerDnaPage from './pages/CareerDnaPage';
import CareerPassportPage from './pages/CareerPassportPage';
import DashboardPage from './pages/DashboardPage';
import GapAnalyzerPage from './pages/GapAnalyzerPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import PlacementArenaPage from './pages/PlacementArenaPage';
import ProjectVaultPage from './pages/ProjectVaultPage';
import PublicPassportPage from './pages/PublicPassportPage';
import RegisterPage from './pages/RegisterPage';
import ResumeBuilderPage from './pages/ResumeBuilderPage';
import RoadmapPage from './pages/RoadmapPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/p/:username" element={<PublicPassportPage />} />

            {/* Onboarding */}
            <Route
              path="/onboarding"
              element={
                <ProtectedRoute requireOnboarding={false}>
                  <OnboardingPage />
                </ProtectedRoute>
              }
            />

            {/* Protected App Workspace */}
            <Route
              path="/app"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="career-dna" element={<CareerDnaPage />} />
              <Route path="gap-analyzer" element={<GapAnalyzerPage />} />
              <Route path="roadmap" element={<RoadmapPage />} />
              <Route path="projects" element={<ProjectVaultPage />} />
              <Route path="arena" element={<PlacementArenaPage />} />
              <Route path="resume" element={<ResumeBuilderPage />} />
              <Route path="passport" element={<CareerPassportPage />} />
              <Route path="achievements" element={<AchievementsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster
          position="bottom-right"
          richColors
          toastOptions={{
            style: {
              background: 'var(--ss-elevated)',
              color: 'var(--ss-text)',
              border: '1px solid var(--ss-border)',
            },
          }}
        />
      </AppProvider>
    </MotionConfig>
  );
}
