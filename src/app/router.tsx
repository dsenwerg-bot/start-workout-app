import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAppStore } from '@/features/store/useAppStore';
import { NutritionPage } from '@/features/nutrition/NutritionPage';
import { OnboardingPage } from '@/features/onboarding/OnboardingPage';
import { PlanPage } from '@/features/plan/PlanPage';
import { ProfilePage } from '@/features/profile/ProfilePage';
import { ProgressPage } from '@/features/progress/ProgressPage';
import { TodayPage } from '@/features/today/TodayPage';
import { WorkoutPage } from '@/features/workout/WorkoutPage';
import { WorkoutSummaryPage } from '@/features/workout/WorkoutSummaryPage';
import { AppShell } from './AppShell';

function RequireProfile() {
  const profile = useAppStore((state) => state.profile);
  if (!profile) return <Navigate to="/onboarding" replace />;
  return <Outlet />;
}

function MainLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/onboarding" element={<OnboardingPage />} />

      <Route element={<RequireProfile />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<TodayPage />} />
          <Route path="/plan" element={<PlanPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/nutrition" element={<NutritionPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="/workout/:sessionId" element={<WorkoutPage />} />
        <Route path="/workout/:sessionId/summary" element={<WorkoutSummaryPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
