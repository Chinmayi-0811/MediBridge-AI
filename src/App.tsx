import { MediBridgeProvider, useMediBridge } from './context/MediBridgeContext';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { HealthAssistant } from './components/HealthAssistant';
import { ClaimChecker } from './components/ClaimChecker';
import { NutritionHabits } from './components/NutritionHabits';
import { WomensWellness } from './components/WomensWellness';
import { LearningCenter } from './components/LearningCenter';
import { ReportCompanion } from './components/ReportCompanion';
import { ProgressView } from './components/ProgressView';
import { PrivacyDisclaimer } from './components/PrivacyDisclaimer';
import { LoginView } from './components/LoginView';

function ActiveView() {
  const { activeSection } = useMediBridge();

  switch (activeSection) {
    case 'assistant':
      return <HealthAssistant />;
    case 'claims':
      return <ClaimChecker />;
    case 'nutrition':
      return <NutritionHabits />;
    case 'womens':
      return <WomensWellness />;
    case 'learning':
      return <LearningCenter />;
    case 'report':
      return <ReportCompanion />;
    case 'progress':
      return <ProgressView />;
    case 'privacy':
      return <PrivacyDisclaimer />;
    case 'dashboard':
    default:
      return <Dashboard />;
  }
}

function AppShell() {
  const { isSignedIn } = useMediBridge();

  if (!isSignedIn) {
    return <LoginView />;
  }

  return (
    <Layout>
      <ActiveView />
    </Layout>
  );
}

export default function App() {
  return (
    <MediBridgeProvider>
      <AppShell />
    </MediBridgeProvider>
  );
}
