import { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { initializeAnalytics, trackPageView, trackSessionEnd, trackUserJourney } from './lib/analytics';
import { initializeFeatureFlags } from './lib/featureFlags';
import { getPageFromPath, getPathFromPage } from './lib/routes';
import { usePageTitle } from './hooks/usePageTitle';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SkipToContent } from './components/SkipToContent';
import { Navigation } from './components/Navigation';
import { EmergencyHelp } from './components/EmergencyHelp';
import { Disclaimer } from './components/Disclaimer';
import { Footer } from './components/Footer';
import { LoginPromptModal } from './components/LoginPromptModal';
import { CookieConsent } from './components/CookieConsent';
import { HomePage } from './pages/HomePage';
import { GettingStartedPage } from './pages/GettingStartedPage';
import { EducationPage } from './pages/EducationPage';
import { AboutPage } from './pages/AboutPage';
import { ChallengesPage } from './pages/ChallengesPage';
import { BookingsPage } from './pages/BookingsPage';
import { PeerCirclesPage } from './pages/PeerCirclesPage';
import { DownloadsPage } from './pages/DownloadsPage';
import { PreparationPage } from './pages/PreparationPage';
import { IntegrationPage } from './pages/IntegrationPage';
import { PromptsPage } from './pages/PromptsPage';
import { BooksArticlesPage } from './pages/BooksArticlesPage';
import { VideosTalksPage } from './pages/VideosTalksPage';
import { PodcastsAudioPage } from './pages/PodcastsAudioPage';
import { EvidenceEducationPage } from './pages/EvidenceEducationPage';
import { PeerCirclesInfoPage } from './pages/PeerCirclesInfoPage';
import { OneOnOneSessionsPage } from './pages/OneOnOneSessionsPage';
import { PricingPage } from './pages/PricingPage';
import { MissionPage } from './pages/MissionPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { FacilitatorsPage } from './pages/FacilitatorsPage';
import { FAQPage } from './pages/FAQPage';
import { PartnershipsPage } from './pages/PartnershipsPage';
import { PartnerReferralPage } from './pages/PartnerReferralPage';
import { PartnershipLoginPage } from './pages/PartnershipLoginPage';
import { ChallengeAccessWrapper } from './components/ChallengeAccessWrapper';
import { ToolAccessWrapper } from './components/ToolAccessWrapper';
import { MoodTrackerPreview } from './components/tools/previews/MoodTrackerPreview';
import { CoreBeliefsPreview } from './components/tools/previews/CoreBeliefsPreview';
import { ModalityMatcherPreview } from './components/tools/previews/ModalityMatcherPreview';
import { IntegrationHubPreview } from './components/tools/previews/IntegrationHubPreview';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';

const IntegrationHubPage = lazy(() => import('./pages/IntegrationHubPage').then(m => ({ default: m.IntegrationHubPage })));
const MoodTrackerPage = lazy(() => import('./pages/MoodTrackerPage').then(m => ({ default: m.MoodTrackerPage })));
const InteractivePromptsPage = lazy(() => import('./pages/InteractivePromptsPage').then(m => ({ default: m.InteractivePromptsPage })));
const DailyPromptsPage = lazy(() => import('./pages/DailyPromptsPage').then(m => ({ default: m.DailyPromptsPage })));
const ActReflectionPage = lazy(() => import('./pages/ActReflectionPage').then(m => ({ default: m.ActReflectionPage })));
const AceReflectionPage = lazy(() => import('./pages/AceReflectionPage').then(m => ({ default: m.AceReflectionPage })));
const SomaticReflectionPage = lazy(() => import('./pages/SomaticReflectionPage').then(m => ({ default: m.SomaticReflectionPage })));
const IfsReflectionPage = lazy(() => import('./pages/IfsReflectionPage').then(m => ({ default: m.IfsReflectionPage })));
const MultiFrameworkReflectionPage = lazy(() => import('./pages/MultiFrameworkReflectionPage').then(m => ({ default: m.MultiFrameworkReflectionPage })));
const IntegrationCardsPage = lazy(() => import('./pages/IntegrationCardsPage').then(m => ({ default: m.IntegrationCardsPage })));
const SelfCompassionChallenge = lazy(() => import('./pages/challenges/SelfCompassionChallenge').then(m => ({ default: m.SelfCompassionChallenge })));
const SettingBoundariesChallenge = lazy(() => import('./pages/challenges/SettingBoundariesChallenge').then(m => ({ default: m.SettingBoundariesChallenge })));
const NegativeThinkingChallenge = lazy(() => import('./pages/challenges/NegativeThinkingChallenge').then(m => ({ default: m.NegativeThinkingChallenge })));
const GratitudeChallenge = lazy(() => import('./pages/challenges/GratitudeChallenge').then(m => ({ default: m.GratitudeChallenge })));
const SocialConnectionChallenge = lazy(() => import('./pages/challenges/SocialConnectionChallenge').then(m => ({ default: m.SocialConnectionChallenge })));
const KnowingSelfChallenge = lazy(() => import('./pages/challenges/KnowingSelfChallenge').then(m => ({ default: m.KnowingSelfChallenge })));
const MotivationChallenge = lazy(() => import('./pages/challenges/MotivationChallenge').then(m => ({ default: m.MotivationChallenge })));
const SleepChallenge = lazy(() => import('./pages/challenges/SleepChallenge').then(m => ({ default: m.SleepChallenge })));
const IntrusiveThoughtsChallenge = lazy(() => import('./pages/challenges/IntrusiveThoughtsChallenge').then(m => ({ default: m.IntrusiveThoughtsChallenge })));
const FindingJoyChallenge = lazy(() => import('./pages/challenges/FindingJoyChallenge').then(m => ({ default: m.FindingJoyChallenge })));
const HypervigilanceChallenge = lazy(() => import('./pages/challenges/HypervigilanceChallenge').then(m => ({ default: m.HypervigilanceChallenge })));
const SomaticResetChallenge = lazy(() => import('./pages/challenges/SomaticResetChallenge').then(m => ({ default: m.SomaticResetChallenge })));
const AngerManagementChallenge = lazy(() => import('./pages/challenges/AngerManagementChallenge').then(m => ({ default: m.AngerManagementChallenge })));
const OverwhelmChallenge = lazy(() => import('./pages/challenges/OverwhelmChallenge').then(m => ({ default: m.OverwhelmChallenge })));
const FacilitatorDashboardPage = lazy(() => import('./pages/FacilitatorDashboardPage').then(m => ({ default: m.FacilitatorDashboardPage })));
const ClinicDashboardPage = lazy(() => import('./pages/ClinicDashboardPage').then(m => ({ default: m.ClinicDashboardPage })));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const LegalPrivacyPage = lazy(() => import('./pages/LegalPrivacyPage').then(m => ({ default: m.LegalPrivacyPage })));
const JoinPeerCirclePage = lazy(() => import('./pages/JoinPeerCirclePage').then(m => ({ default: m.JoinPeerCirclePage })));
const AskQuestionPage = lazy(() => import('./pages/AskQuestionPage').then(m => ({ default: m.AskQuestionPage })));
const ShannonBookingsPage = lazy(() => import('./pages/ShannonBookingsPage').then(m => ({ default: m.ShannonBookingsPage })));
const ModalityMatcherPage = lazy(() => import('./pages/ModalityMatcherPage').then(m => ({ default: m.ModalityMatcherPage })));
const IDCoreBeliefPage = lazy(() => import('./pages/IDCoreBeliefPage').then(m => ({ default: m.IDCoreBeliefPage })));
const IDCoreBeliefResultsPage = lazy(() => import('./pages/IDCoreBeliefResultsPage').then(m => ({ default: m.IDCoreBeliefResultsPage })));
const MessageFacilitatorPage = lazy(() => import('./pages/MessageFacilitatorPage').then(m => ({ default: m.MessageFacilitatorPage })));
const SessionVaultPage = lazy(() => import('./pages/SessionVaultPage').then(m => ({ default: m.SessionVaultPage })));
const GoalsPage = lazy(() => import('./pages/GoalsPage').then(m => ({ default: m.GoalsPage })));
const ZoomManagementPage = lazy(() => import('./pages/ZoomManagementPage').then(m => ({ default: m.ZoomManagementPage })));

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(() => getPageFromPath(location.pathname));
  const [previousPage, setPreviousPage] = useState('');
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [requestedPage, setRequestedPage] = useState('');
  const { user, profile, loading } = useAuth();

  usePageTitle(currentPage);

  useEffect(() => {
    const page = getPageFromPath(location.pathname);
    setCurrentPage(page);
  }, [location.pathname]);

  useEffect(() => {
    initializeAnalytics();

    const handleBeforeUnload = () => {
      trackSessionEnd();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      trackSessionEnd();
    };
  }, []);

  useEffect(() => {
    if (user) {
      initializeAnalytics(user.id);
      initializeFeatureFlags(user.id);
    }
  }, [user]);

  useEffect(() => {
    trackPageView(currentPage, {
      user_role: profile?.role,
      is_authenticated: !!user,
    });

    if (previousPage && previousPage !== currentPage) {
      trackUserJourney(previousPage, currentPage);
    }

    setPreviousPage(currentPage);
  }, [currentPage, user, profile]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('reset-password') === 'true') {
      setCurrentPage('reset-password');
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (!loading && user && profile && currentPage === 'home') {
      if (profile.role === 'admin') {
        setCurrentPage('admin-dashboard');
      } else if (profile.role === 'facilitator') {
        setCurrentPage('facilitator-dashboard');
      } else if (profile.role === 'clinic') {
        setCurrentPage('clinic-dashboard');
      } else if (profile.role === 'client') {
        setCurrentPage('hub');
      }
    }
  }, [loading, user, profile, currentPage]);

  const handleNavigate = (page: string) => {
    if (['hub', 'bookings', 'circles', 'downloads'].includes(page) && !user) {
      setRequestedPage(page);
      setShowLoginPrompt(true);
      return;
    }

    if (page === 'facilitator-dashboard' && profile?.role !== 'facilitator' && profile?.role !== 'admin') {
      setRequestedPage(page);
      setShowLoginPrompt(true);
      return;
    }

    if (page === 'clinic-dashboard' && profile?.role !== 'clinic' && profile?.role !== 'admin') {
      setRequestedPage(page);
      setShowLoginPrompt(true);
      return;
    }

    if (page === 'admin-dashboard' && profile?.role !== 'admin') {
      setRequestedPage(page);
      setShowLoginPrompt(true);
      return;
    }

    const path = getPathFromPage(page);
    navigate(path);
    window.scrollTo(0, 0);
  };

  const handleCloseLoginPrompt = () => {
    setShowLoginPrompt(false);
    setRequestedPage('');
    setCurrentPage('home');
  };

  const LoadingFallback = () => (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-eucalyptus-600 mb-3"></div>
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>
  );

  if (loading) {
    return <LoadingFallback />;
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <SkipToContent />
      <Navigation currentPage={currentPage} onNavigate={handleNavigate} />

      <main id="main-content" className="flex-grow" tabIndex={-1}>
        {currentPage === 'home' && <HomePage onNavigate={handleNavigate} />}
        {currentPage === 'getting-started' && <GettingStartedPage onNavigate={handleNavigate} />}
        {currentPage === 'preparation' && <PreparationPage onNavigate={handleNavigate} />}
        {currentPage === 'integration' && <IntegrationPage onNavigate={handleNavigate} />}
        {currentPage === 'challenges' && <ChallengesPage onNavigate={handleNavigate} />}
        {currentPage === 'challenge-self-compassion' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="self-compassion" onNavigate={handleNavigate}>
              <SelfCompassionChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'challenge-setting-boundaries' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="setting-boundaries" onNavigate={handleNavigate}>
              <SettingBoundariesChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'challenge-negative-thinking' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="negative-thinking" onNavigate={handleNavigate}>
              <NegativeThinkingChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'challenge-gratitude' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="gratitude" onNavigate={handleNavigate}>
              <GratitudeChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'challenge-social-connection' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="social-connection" onNavigate={handleNavigate}>
              <SocialConnectionChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'challenge-knowing-self' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="knowing-self" onNavigate={handleNavigate}>
              <KnowingSelfChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'challenge-motivation' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="motivation" onNavigate={handleNavigate}>
              <MotivationChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'challenge-sleep' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="sleep" onNavigate={handleNavigate}>
              <SleepChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'challenge-intrusive-thoughts' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="intrusive-thoughts" onNavigate={handleNavigate}>
              <IntrusiveThoughtsChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'challenge-finding-joy' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="finding-joy" onNavigate={handleNavigate}>
              <FindingJoyChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'challenge-hypervigilance' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="hypervigilance" onNavigate={handleNavigate}>
              <HypervigilanceChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'challenge-somatic-reset' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="somatic-reset" onNavigate={handleNavigate}>
              <SomaticResetChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'challenge-anger-management' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="anger-management" onNavigate={handleNavigate}>
              <AngerManagementChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'challenge-managing-overwhelm' && (
          <Suspense fallback={<LoadingFallback />}>
            <ChallengeAccessWrapper challengeId="managing-overwhelm" onNavigate={handleNavigate}>
              <OverwhelmChallenge onNavigate={handleNavigate} />
            </ChallengeAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'prompts' && <PromptsPage onNavigate={handleNavigate} />}
        {currentPage === 'integration-cards' && (
          <Suspense fallback={<LoadingFallback />}>
            <IntegrationCardsPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'daily-prompts' && (
          <Suspense fallback={<LoadingFallback />}>
            <ToolAccessWrapper toolName="Daily Check-In" toolDescription="Track your daily wellbeing with Daily Check-In. Available with Weekly Membership or 15-Week Program.">
              <DailyPromptsPage onNavigate={handleNavigate} />
            </ToolAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'act-reflection' && (
          <Suspense fallback={<LoadingFallback />}>
            <ActReflectionPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'ace-reflection' && (
          <Suspense fallback={<LoadingFallback />}>
            <AceReflectionPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'somatic-reflection' && (
          <Suspense fallback={<LoadingFallback />}>
            <SomaticReflectionPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'ifs-reflection' && (
          <Suspense fallback={<LoadingFallback />}>
            <IfsReflectionPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'multi-framework' && (
          <Suspense fallback={<LoadingFallback />}>
            <MultiFrameworkReflectionPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'pricing' && <PricingPage onNavigate={handleNavigate} />}
        {currentPage === 'books-articles' && <BooksArticlesPage onNavigate={handleNavigate} />}
        {currentPage === 'videos-talks' && <VideosTalksPage onNavigate={handleNavigate} />}
        {currentPage === 'podcasts-audio' && <PodcastsAudioPage onNavigate={handleNavigate} />}
        {currentPage === 'evidence-education' && <EvidenceEducationPage onNavigate={handleNavigate} />}
        {currentPage === 'peer-circles-info' && <PeerCirclesInfoPage onNavigate={handleNavigate} />}
        {currentPage === 'one-on-one' && <OneOnOneSessionsPage onNavigate={handleNavigate} />}
        {currentPage === 'shannon-bookings' && (
          <Suspense fallback={<LoadingFallback />}>
            <ShannonBookingsPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'facilitators' && <FacilitatorsPage onNavigate={handleNavigate} />}
        {currentPage === 'education' && <EducationPage onNavigate={handleNavigate} />}
        {currentPage === 'about' && <AboutPage onNavigate={handleNavigate} />}
        {currentPage === 'mission' && <MissionPage onNavigate={handleNavigate} />}
        {currentPage === 'resources' && <ResourcesPage onNavigate={handleNavigate} />}
        {currentPage === 'legal-privacy' && (
          <Suspense fallback={<LoadingFallback />}>
            <LegalPrivacyPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'faq' && <FAQPage onNavigate={handleNavigate} />}
        {currentPage === 'partnerships' && <PartnershipsPage onNavigate={handleNavigate} />}
        {currentPage === 'partner-referral' && <PartnerReferralPage onNavigate={handleNavigate} />}
        {currentPage === 'partnership-login' && <PartnershipLoginPage onNavigate={handleNavigate} />}
        {currentPage === 'join-peer-circle' && (
          <Suspense fallback={<LoadingFallback />}>
            <JoinPeerCirclePage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'ask-question' && (
          <Suspense fallback={<LoadingFallback />}>
            <AskQuestionPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'hub' && (
          <Suspense fallback={<LoadingFallback />}>
            <ToolAccessWrapper
              toolName="Integration Hub"
              toolDescription="Your personal dashboard for all your healing journey data."
              previewComponent={<IntegrationHubPreview />}
            >
              <IntegrationHubPage onNavigate={handleNavigate} />
            </ToolAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'bookings' && user && <BookingsPage onNavigate={handleNavigate} />}
        {currentPage === 'circles' && user && <PeerCirclesPage onNavigate={handleNavigate} />}
        {currentPage === 'downloads' && user && <DownloadsPage onNavigate={handleNavigate} />}
        {currentPage === 'mood-tracker' && (
          <Suspense fallback={<LoadingFallback />}>
            <ToolAccessWrapper
              toolName="Mood Tracker"
              toolDescription="Monitor your emotional wellbeing over time with Mood Tracker. Available with Weekly Membership or 15-Week Program."
              previewComponent={<MoodTrackerPreview />}
            >
              <MoodTrackerPage onNavigate={handleNavigate} />
            </ToolAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'modality-matcher' && (
          <Suspense fallback={<LoadingFallback />}>
            <ToolAccessWrapper
              toolName="Modality Matcher"
              toolDescription="Discover which therapeutic approach best suits your needs. Available with Weekly Membership or 15-Week Program."
              previewComponent={<ModalityMatcherPreview />}
            >
              <ModalityMatcherPage onNavigate={handleNavigate} />
            </ToolAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'id-core-beliefs' && (
          <Suspense fallback={<LoadingFallback />}>
            <ToolAccessWrapper
              toolName="Core Belief Identifier"
              toolDescription="Identify and understand your core beliefs. Available with Weekly Membership or 15-Week Program."
              previewComponent={<CoreBeliefsPreview />}
            >
              <IDCoreBeliefPage onNavigate={handleNavigate} />
            </ToolAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'interactive-prompts' && (
          <Suspense fallback={<LoadingFallback />}>
            <ToolAccessWrapper toolName="Interactive Journalling" toolDescription="Engage with guided journalling prompts. Available with Weekly Membership or 15-Week Program.">
              <InteractivePromptsPage onNavigate={handleNavigate} />
            </ToolAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'id-core-belief-results' && (
          <Suspense fallback={<LoadingFallback />}>
            <ToolAccessWrapper
              toolName="Core Belief Results"
              toolDescription="View your core belief assessment results. Available with Weekly Membership or 15-Week Program."
              previewComponent={<CoreBeliefsPreview />}
            >
              <IDCoreBeliefResultsPage onNavigate={handleNavigate} />
            </ToolAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'goals' && (
          <Suspense fallback={<LoadingFallback />}>
            <GoalsPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'message-facilitator' && (
          <Suspense fallback={<LoadingFallback />}>
            <ToolAccessWrapper toolName="Message Facilitator" toolDescription="Connect with your facilitator for personalized support. Available with Weekly Membership or 15-Week Program.">
              <MessageFacilitatorPage onNavigate={handleNavigate} />
            </ToolAccessWrapper>
          </Suspense>
        )}
        {currentPage === 'session-vault' && (
          <Suspense fallback={<LoadingFallback />}>
            <SessionVaultPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'facilitator-dashboard' && user && (profile?.role === 'facilitator' || profile?.role === 'admin') && (
          <Suspense fallback={<LoadingFallback />}>
            <FacilitatorDashboardPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'clinic-dashboard' && user && (profile?.role === 'clinic' || profile?.role === 'admin') && (
          <Suspense fallback={<LoadingFallback />}>
            <ClinicDashboardPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'admin-dashboard' && user && profile?.role === 'admin' && (
          <Suspense fallback={<LoadingFallback />}>
            <AdminDashboardPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'zoom-management' && (
          <Suspense fallback={<LoadingFallback />}>
            <ZoomManagementPage onNavigate={handleNavigate} />
          </Suspense>
        )}
        {currentPage === 'forgot-password' && <ForgotPasswordPage onNavigate={handleNavigate} />}
        {currentPage === 'reset-password' && <ResetPasswordPage onNavigate={handleNavigate} />}
        {currentPage === 'profile-settings' && <ProfileSettingsPage onNavigate={handleNavigate} />}
      </main>

      <Disclaimer />
      <EmergencyHelp />
      <Footer onNavigate={handleNavigate} />

      <LoginPromptModal
        isOpen={showLoginPrompt}
        onClose={handleCloseLoginPrompt}
        pageName={requestedPage}
      />
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <AppContent />
            <CookieConsent />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
