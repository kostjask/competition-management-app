import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import {
  RequireRole,
  RequireGuest,
  RequireAuth,
  LoginPage,
  RegisterPage,
  VerifyEmailPage,
  ProfilePage,
} from "../auth";
import { NotFound } from "../pages/NotFound";
import { OnboardingPage } from "../auth/OnboardingPage";
import { RecoveryPage } from "../auth/RecoveryPage";
import { ResetPasswordPage } from "../auth/ResetPasswordPage";
import { InvitationPage } from "../auth/InvitationPage";
import { Home } from "../pages/Home";
import { AppLayout } from "../components/layouts/AppLayout";
import { AuthLayout } from "../components/layouts/AuthLayout";
import { SectionLayout } from "../components/layouts/SectionLayout.tsx";
import { OrganizerEventLayout } from "../components/layouts/OrganizerEventLayout.tsx";
import { FullPageLoading } from "../components/LoadingSpinner.tsx";

// Lazy load role-specific sections
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard.tsx"));
const DanceExpressDashboard = lazy(() => import("../pages/admin/DanceExpressDashboard.tsx"));
const ContentPage = lazy(() => import("../pages/content/ContentPage.tsx"));
const InvitationsPage = lazy(() => import("../pages/admin/InvitationsPage.tsx"));
const StaffPage = lazy(() => import("../pages/admin/StaffPage.tsx"));
const ReviewPage = lazy(() => import("../pages/applications/ReviewPage.tsx"));
const PerformanceRegister = lazy(() => import("../pages/performances/PerformanceRegister.tsx"));
const SchedulePage = lazy(() => import("../pages/schedule/SchedulePage.tsx"));
const ScoringPage = lazy(() => import("../pages/scoring/ScoringPage.tsx"));
const ResultsPage = lazy(() => import("../pages/results/ResultsPage.tsx"));
const DancerRoster = lazy(() => import("../pages/entries/DancerRoster.tsx"));
const EntryWorkspace = lazy(() => import("../pages/entries/EntryWorkspace.tsx"));
const MusicPage = lazy(() => import("../pages/music/MusicPage.tsx"));
const ApplicationsPage = lazy(() => import("../pages/applications/ApplicationsPage.tsx"));
const DanceExpressLanding = lazy(() => import("../pages/applications/DanceExpressLanding.tsx"));
const EventApplicationPage = lazy(() => import("../pages/applications/EventApplicationPage.tsx"));
const JudgeInterface = lazy(() => import("../pages/judge/JudgeInterface.tsx"));
const RepresentativeConsole = lazy(() => import("../pages/representative/RepresentativeConsole.tsx"));
const ModeratorControls = lazy(() => import("../pages/moderator/ModeratorControls.tsx"));
const EventsList = lazy(() => import("../pages/events/EventsList.tsx"));
const EventsCreate = lazy(() => import("../pages/events/EventsCreate.tsx"));
const EventEdit = lazy(() => import("../pages/events/EventEdit.tsx"));
const EventInfo = lazy(() => import("../pages/events/EventInfo.tsx"));
const FoundationFixture = import.meta.env.DEV ? lazy(() => import("../components/ui/FoundationFixture.tsx")) : null;
const RedesignPreview = import.meta.env.DEV ? lazy(() => import("../components/ui/RedesignPreview.tsx")) : null;
const AccessFixture = import.meta.env.DEV ? lazy(() => import("../auth/AccessFixture.tsx")) : null;

function LazyWrapper({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<FullPageLoading />}>{children}</Suspense>;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/auth/onboarding" element={<AuthLayout><OnboardingPage /></AuthLayout>} />
      <Route path="/auth/forgot-password" element={<AuthLayout><RecoveryPage key="recovery" kind="recovery" /></AuthLayout>} />
      <Route path="/auth/resend-verification" element={<AuthLayout><RecoveryPage key="resend" kind="resend" /></AuthLayout>} />
      <Route path="/auth/correct-email" element={<AuthLayout><RecoveryPage key="correction" kind="correction" /></AuthLayout>} />
      <Route path="/auth/reset-password" element={<AuthLayout><ResetPasswordPage /></AuthLayout>} />
      <Route path="/auth/accept-invitation" element={<AuthLayout><InvitationPage /></AuthLayout>} />
      {AccessFixture && <Route path="/__fixtures/access/:eventId" element={<LazyWrapper><AccessFixture /></LazyWrapper>} />}
      {FoundationFixture && <Route path="/__fixtures/foundation" element={<LazyWrapper><FoundationFixture /></LazyWrapper>} />}
      {RedesignPreview && <Route path="/__fixtures/redesign" element={<LazyWrapper><RedesignPreview /></LazyWrapper>} />}
      {/* Auth routes - isolated layout without navigation */}
      <Route
        path="/auth/login"
        element={
          <AuthLayout>
            <RequireGuest signIn>
              <LoginPage />
            </RequireGuest>
          </AuthLayout>
        }
      />
      <Route
        path="/auth/register"
        element={
          <AuthLayout>
            <RequireGuest>
              <RegisterPage />
            </RequireGuest>
          </AuthLayout>
        }
      />
      <Route
        path="/verify-email"
        element={
          <AuthLayout>
            <VerifyEmailPage />
          </AuthLayout>
        }
      />
      <Route path="/login" element={<Navigate to="/auth/login" replace />} />

      {/* All other routes use AppLayout with navigation */}
      <Route
        path="/*"
        element={
          <AppLayout>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Home />} />
              <Route path="/events" element={<RequireAuth><EventsList /></RequireAuth>} />
              <Route path="/events/new" element={<RequireRole role="admin"><EventsCreate /></RequireRole>} />
              <Route path="/events/:id" element={<RequireAuth><EventInfo /></RequireAuth>} />
              <Route path="/events/:id/edit" element={<RequireRole role="admin"><EventEdit /></RequireRole>} />
              <Route path="/applications" element={<RequireAuth><LazyWrapper><ApplicationsPage /></LazyWrapper></RequireAuth>} />
              <Route path="/applications/current" element={<RequireAuth><LazyWrapper><DanceExpressLanding role="studio" /></LazyWrapper></RequireAuth>} />
              <Route path="/events/:eventId/studios/:studioId/music" element={<RequireAuth><LazyWrapper><MusicPage /></LazyWrapper></RequireAuth>} />
              <Route path="/events/:eventId/studios/:studioId/dancers" element={<RequireAuth><LazyWrapper><DancerRoster /></LazyWrapper></RequireAuth>} />
              <Route path="/events/:eventId/studios/:studioId/performances" element={<RequireAuth><LazyWrapper><EntryWorkspace /></LazyWrapper></RequireAuth>} />
              <Route path="/events/:eventId/studios/:studioId/performances/new" element={<RequireAuth><LazyWrapper><EntryWorkspace creating /></LazyWrapper></RequireAuth>} />
              <Route path="/events/:eventId/studios/:studioId/performances/:performanceId/edit" element={<RequireAuth><LazyWrapper><EntryWorkspace /></LazyWrapper></RequireAuth>} />
              <Route path="/content/studio" element={<RequireRole role="admin"><LazyWrapper><ContentPage /></LazyWrapper></RequireRole>} />
              <Route path="/content/festivals" element={<RequireRole role="admin"><LazyWrapper><ContentPage /></LazyWrapper></RequireRole>} />
              <Route path="/content/editions/:editionId" element={<RequireRole role="admin"><LazyWrapper><ContentPage /></LazyWrapper></RequireRole>} />
              <Route path="/events/:id/register" element={<RequireAuth><LazyWrapper><EventApplicationPage /></LazyWrapper></RequireAuth>} />
              <Route path="/events/:id/studio" element={<RequireAuth><LazyWrapper><EventApplicationPage /></LazyWrapper></RequireAuth>} />

              {/* Profile */}
              <Route
                path="/auth/profile"
                element={
                  <RequireAuth>
                    <ProfilePage />
                  </RequireAuth>
                }
              />

              {/* Role-based routes with code splitting */}
              <Route
                path="/admin/*"
                element={
                  <RequireRole role="admin">
                    <SectionLayout />
                  </RequireRole>
                }
              >
                <Route path="invitations" element={<LazyWrapper><InvitationsPage /></LazyWrapper>} />
                <Route path="events" element={<LazyWrapper><AdminDashboard /></LazyWrapper>} />
                <Route path="events/:eventId" element={<OrganizerEventLayout />}>
                  <Route path="staff" element={<LazyWrapper><StaffPage /></LazyWrapper>} />
                  <Route path="applications" element={<LazyWrapper><ReviewPage /></LazyWrapper>} />
                  <Route path="performances" element={<LazyWrapper><PerformanceRegister /></LazyWrapper>} />
                  <Route path="schedule" element={<LazyWrapper><SchedulePage /></LazyWrapper>} />
                  <Route path="scoring" element={<LazyWrapper><ScoringPage /></LazyWrapper>} />
                  <Route path="results" element={<LazyWrapper><ResultsPage /></LazyWrapper>} />
                  <Route path="live" element={<LazyWrapper><ModeratorControls organizer /></LazyWrapper>} />
                  <Route path="setup" element={<LazyWrapper><EventEdit /></LazyWrapper>} />
                </Route>
                <Route
                  index
                  element={
                    <LazyWrapper>
                      <DanceExpressDashboard />
                    </LazyWrapper>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Route>

              <Route
                path="/judge/*"
                element={
                  <RequireRole role="judge">
                    <SectionLayout />
                  </RequireRole>
                }
              >
                <Route index element={<LazyWrapper><DanceExpressLanding role="judge" /></LazyWrapper>} />
                <Route path="assignments" element={<LazyWrapper><JudgeInterface /></LazyWrapper>} />
                <Route path="events/:eventId/score" element={<LazyWrapper><JudgeInterface /></LazyWrapper>} />
                <Route path="*" element={<NotFound />} />
              </Route>

              <Route
                path="/representative/*"
                element={
                  <RequireRole role="representative">
                    <SectionLayout />
                  </RequireRole>
                }
              >
                <Route
                  index
                  element={
                    <LazyWrapper>
                      <RepresentativeConsole />
                    </LazyWrapper>
                  }
                />
                <Route
                  path="*"
                  element={<NotFound />}
                />
              </Route>

              <Route
                path="/moderator/*"
                element={
                  <RequireRole role="moderator">
                    <SectionLayout />
                  </RequireRole>
                }
              >
                <Route index element={<LazyWrapper><DanceExpressLanding role="moderator" /></LazyWrapper>} />
                <Route path="assignments" element={<LazyWrapper><ModeratorControls /></LazyWrapper>} />
                <Route path="events/:eventId/live" element={<LazyWrapper><ModeratorControls /></LazyWrapper>} />
                <Route
                  path="*"
                  element={<Navigate to="/moderator" replace />}
                />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AppLayout>
        }
      />
    </Routes>
  );
}
