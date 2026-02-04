import { useEffect, useState, ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { checkToolAccess } from '../lib/accessControl';
import { PaywallModal } from './PaywallModal';
import { AuthModal } from './auth/AuthModal';
import { ChallengePreview } from './tools/previews/ChallengePreview';

interface ChallengeAccessWrapperProps {
  challengeId: string;
  children: ReactNode;
  onNavigate?: (page: string) => void;
  previewComponent?: ReactNode;
}

interface ChallengeInfo {
  challenge_id: string;
  title: string;
  description: string;
  price: number;
}

export function ChallengeAccessWrapper({ challengeId, children, previewComponent }: ChallengeAccessWrapperProps) {
  const { user } = useAuth();
  const [hasAccess, setHasAccess] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [challengeInfo, setChallengeInfo] = useState<ChallengeInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    checkAccess();
  }, [challengeId, user]);

  const checkAccess = async () => {
    try {
      const catalogueResult = await supabase
        .from('challenges_catalogue')
        .select('*')
        .eq('challenge_id', challengeId)
        .maybeSingle();

      if (catalogueResult.data) {
        setChallengeInfo(catalogueResult.data);
      }

      const result = await checkToolAccess(user?.id);

      if (result.hasAccess) {
        setHasAccess(true);
        setShowPaywall(false);
        setShowAuthModal(false);
      } else {
        setHasAccess(false);
        if (result.reason === 'no_auth') {
          setShowAuthModal(true);
          setShowPaywall(false);
        } else if (result.reason === 'no_membership') {
          setShowPaywall(true);
          setShowAuthModal(false);
        }
      }
    } catch (error) {
      console.error('Error checking challenge access:', error);
      setHasAccess(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = () => {
    setShowAuthModal(true);
  };

  const handleUpgrade = () => {
    setShowPaywall(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-eucalyptus-600 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-mist-700">Loading challenge...</p>
        </div>
      </div>
    );
  }

  if (!hasAccess && challengeInfo) {
    const isAuthenticated = !!user;

    const preview = previewComponent || (
      <ChallengePreview
        challengeTitle={challengeInfo.title}
        challengeDescription={challengeInfo.description}
        isAuthenticated={isAuthenticated}
        onSignIn={!isAuthenticated ? handleSignIn : undefined}
        onUpgrade={isAuthenticated ? handleUpgrade : undefined}
      />
    );

    return (
      <>
        {preview}
        <PaywallModal
          isOpen={showPaywall}
          onClose={() => setShowPaywall(false)}
          title="Membership Required"
          description={`Access ${challengeInfo.title} with a Weekly Membership or 15-Week Program.`}
          featureName={challengeInfo.title}
        />
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          initialMode="login"
          onSuccess={() => {
            setShowAuthModal(false);
            checkAccess();
          }}
        />
      </>
    );
  }

  return (
    <>
      {children}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode="login"
      />
    </>
  );
}
