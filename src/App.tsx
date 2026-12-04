import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AegisProvider } from '@/context/AegisContext';
import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AppShell } from '@/components/shell/AppShell';
import { LandingPage } from '@/pages/LandingPage';
import { PublicExplorerPage } from '@/pages/PublicExplorerPage';
import { CitizenPortalPage } from '@/pages/CitizenPortalPage';
import { AuthEntryPage } from '@/pages/auth/AuthEntryPage';
import { CitizenAuthPage } from '@/pages/auth/CitizenAuthPage';
import { AuthorityAuthPage } from '@/pages/auth/AuthorityAuthPage';
import { ForgotPasswordPage, VerifyOtpPage } from '@/pages/auth/RecoveryVerifyPages';
import { CommandCenterPage } from '@/pages/CommandCenterPage';
import { LiveDisasterMapPage } from '@/pages/LiveDisasterMapPage';
import { DisasterEventsPage } from '@/pages/DisasterEventsPage';
import { RiskAnalysisPage } from '@/pages/RiskAnalysisPage';
import { IncidentManagementPage } from '@/pages/IncidentManagementPage';
import { SosEmergencyPage } from '@/pages/SosEmergencyPage';
import { RescueTeamsPage } from '@/pages/RescueTeamsPage';
import { ResourceAllocationPage } from '@/pages/ResourceAllocationPage';
import { EvacuationRoutesPage } from '@/pages/EvacuationRoutesPage';
import { AiAgentsPage } from '@/pages/AiAgentsPage';
import { DamageAssessmentPage } from '@/pages/DamageAssessmentPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { SituationReportsPage } from '@/pages/SituationReportsPage';
import { SimulationModePage } from '@/pages/SimulationModePage';
import { EmergencyAssistantPage } from '@/pages/EmergencyAssistantPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { SystemStatusPage } from '@/pages/SystemStatusPage';
import { UserProfilePage } from '@/pages/UserProfilePage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AegisProvider>
            <Routes>
              {/* Public Experience (Palette A) */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/explore" element={<PublicExplorerPage />} />

              {/* Editorial Authentication Experience */}
              <Route path="/auth" element={<AuthEntryPage />} />
              <Route path="/auth/citizen/login" element={<CitizenAuthPage mode="login" />} />
              <Route path="/auth/citizen/signup" element={<CitizenAuthPage mode="signup" />} />
              <Route path="/auth/authority/login" element={<AuthorityAuthPage mode="login" />} />
              <Route path="/auth/authority/signup" element={<AuthorityAuthPage mode="signup" />} />
              <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/auth/verify" element={<VerifyOtpPage />} />

              {/* Citizen Experience (Palette C) */}
              <Route path="/citizen" element={<CitizenPortalPage />} />

              {/* Authority Command Center & Operations (Protected by Server-Verified RBAC) */}
              <Route
                element={
                  <ProtectedRoute requiredRole="AUTHORITY">
                    <AppShell />
                  </ProtectedRoute>
                }
              >
                <Route path="/command" element={<CommandCenterPage />} />
                <Route path="/map" element={<LiveDisasterMapPage />} />
                <Route path="/events" element={<DisasterEventsPage />} />
                <Route path="/risk" element={<RiskAnalysisPage />} />
                <Route path="/incidents" element={<IncidentManagementPage />} />
                <Route path="/sos" element={<SosEmergencyPage />} />
                <Route path="/teams" element={<RescueTeamsPage />} />
                <Route path="/resources" element={<ResourceAllocationPage />} />
                <Route path="/routes" element={<EvacuationRoutesPage />} />
                <Route path="/agents" element={<AiAgentsPage />} />
                <Route path="/damage" element={<DamageAssessmentPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/reports" element={<SituationReportsPage />} />
                <Route path="/simulation" element={<SimulationModePage />} />
                <Route path="/assistant" element={<EmergencyAssistantPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/system" element={<SystemStatusPage />} />
                <Route path="/profile" element={<UserProfilePage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </AegisProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
