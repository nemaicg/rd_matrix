import React, { useEffect, useState } from 'react';
import { AppView } from './types/lims';
import { LimsProvider } from './context/LimsContext';
import { HomeShowcase } from './screens/HomeShowcase';
import { LabDashboard } from './screens/LabDashboard';
import { ResearcherWorkbench } from './screens/ResearcherWorkbench';
import { HeatRegistry } from './screens/HeatRegistry';
import { HeatDetail } from './screens/HeatDetail';
import { NewTestRequest } from './screens/NewTestRequest';
import { PilotMeltRequest } from './screens/PilotMeltRequest';
import { AnalyticsDecision } from './screens/AnalyticsDecision';
import { FlowchartSpec } from './screens/FlowchartSpec';

const VALID_VIEWS: AppView[] = [
  'showcase',
  'dashboard',
  'workbench',
  'registry',
  'heat-detail',
  'test-request',
  'pilot-melt',
  'analytics',
  'architecture',
];

function parseHashRoute(): { view: AppView; heatId: string } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { view: 'dashboard', heatId: 'HT-2026-8841' };
  const [rawView, rawId] = hash.split('/');
  const view = VALID_VIEWS.includes(rawView as AppView)
    ? (rawView as AppView)
    : 'dashboard';
  return {
    view,
    heatId: rawId ? decodeURIComponent(rawId) : 'HT-2026-8841',
  };
}

function MaTRIxApp() {
  const initial = parseHashRoute();
  const [activeView, setActiveView] = useState<AppView>(initial.view);
  const [selectedHeatId, setSelectedHeatId] = useState<string>(initial.heatId);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute();
      setActiveView(next.view);
      setSelectedHeatId(next.heatId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (view: AppView, heatId?: string) => {
    const nextHeat = heatId || selectedHeatId;
    if (heatId) setSelectedHeatId(heatId);
    setActiveView(view);
    window.location.hash =
      view === 'heat-detail' || (view === 'test-request' && heatId)
        ? `#/${view}/${encodeURIComponent(nextHeat)}`
        : `#/${view}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  switch (activeView) {
    case 'showcase':
      return <HomeShowcase onNavigate={navigate} />;
    case 'dashboard':
      return <LabDashboard onNavigate={navigate} />;
    case 'workbench':
      return <ResearcherWorkbench onNavigate={navigate} />;
    case 'registry':
      return <HeatRegistry onNavigate={navigate} />;
    case 'heat-detail':
      return <HeatDetail heatId={selectedHeatId} onNavigate={navigate} />;
    case 'test-request':
      return <NewTestRequest initialHeatId={selectedHeatId} onNavigate={navigate} />;
    case 'pilot-melt':
      return <PilotMeltRequest onNavigate={navigate} />;
    case 'analytics':
      return <AnalyticsDecision onNavigate={navigate} />;
    case 'architecture':
      return <FlowchartSpec onNavigate={navigate} />;
    default:
      return <LabDashboard onNavigate={navigate} />;
  }
}

export default function App() {
  return (
    <LimsProvider>
      <MaTRIxApp />
    </LimsProvider>
  );
}
