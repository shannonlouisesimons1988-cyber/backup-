import React, { useEffect, useState, ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { checkToolAccess } from '../lib/accessControl';
import { PaywallModal } from './PaywallModal';
import { AuthModal } from './auth/AuthModal';

interface ToolAccessWrapperProps {
  children: ReactNode;
  toolName: string;
  toolDescription?: string;
  previewComponent?: ReactNode;
}

export function ToolAccessWrapper({ children, toolName, toolDescription, previewComponent }: ToolAccessWrapperProps) {
  const { user } = useAuth();
  const [hasAccess, setHasAccess] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAccess();
  }, [user]);

  const checkAccess = async () => {
    setLoading(true);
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
    setLoading(false);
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
          <div className="inline-block w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-slate-700">Loading...</p>
        </div>
      </div>
    );
  }

  if (!hasAccess && previewComponent) {
    // Show preview card with sign in or upgrade buttons
    const isAuthenticated = !!user;

    return (
      <>
        {React.cloneElement(previewComponent as React.ReactElement, {
          isAuthenticated,
          onSignIn: !isAuthenticated ? handleSignIn : undefined,
          onUpgrade: isAuthenticated ? handleUpgrade : undefined,
        })}
        <PaywallModal
          isOpen={showPaywall}
          onClose={() => setShowPaywall(false)}
          title="Membership Required"
          description={toolDescription || `Access ${toolName} with a Weekly Membership or 15-Week Program.`}
          featureName={toolName}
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

  if (!hasAccess) {
    // Render content with modal overlay
    return (
      <>
        {children}
        <PaywallModal
          isOpen={showPaywall}
          onClose={() => {
            setShowPaywall(false);
            window.history.back();
          }}
          title="Membership Required"
          description={toolDescription || `Access ${toolName} with a Weekly Membership or 15-Week Program.`}
          featureName={toolName}
        />
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => {
            setShowAuthModal(false);
            window.history.back();
          }}
          initialMode="login"
          onSuccess={() => {
            setShowAuthModal(false);
            checkAccess();
          }}
        />
      </>
    );
  }

  return <>{children}</>;
}
