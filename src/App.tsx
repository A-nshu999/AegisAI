import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AegisProvider } from '@/context/AegisContext';
import { AppShell } from '@/components/shell/AppShell';
import { LandingPage } from '@/pages/LandingPage';
import { PublicExplorerPage } from '@/pages/PublicExplorerPage';
import { CitizenPortalPage } from '@/pages/CitizenPortalPage';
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
        <AegisProvider>
          <Routes>
            {/* Public Experience (Palette A) */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/explore" element={<PublicExplorerPage />} />

            {/* Citizen Experience (Palette C) */}
            <Route path="/citizen" element={<CitizenPortalPage />} />

            {/* Authority Command Center & Operations (Palette B / Palette D for Analytics) */}
            <Route element={<AppShell />}>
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
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
