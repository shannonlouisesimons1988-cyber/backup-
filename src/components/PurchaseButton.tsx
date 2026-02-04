import { useState } from 'react';
import { Lock, ShoppingCart, Loader } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { redirectToCheckout } from '../lib/stripe';
import { useToast } from '../contexts/ToastContext';

interface PurchaseButtonProps {
  productType: 'one_on_one' | 'peer_circle' | 'challenge' | 'challenge_bundle';
  productId?: string;
  amount: number;
  buttonText?: string;
  description?: string;
  metadata?: Record<string, string>;
  successUrl?: string;
  cancelUrl?: string;
  className?: string;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  onAuthRequired?: () => void;
  disabled?: boolean;
}

export function PurchaseButton({
  productType,
  productId,
  amount,
  buttonText,
  description,
  metadata = {},
  successUrl,
  cancelUrl,
  className = '',
  variant = 'primary',
  size = 'md',
  icon,
  onAuthRequired,
  disabled = false,
}: PurchaseButtonProps) {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const getDefaultButtonText = () => {
    switch (productType) {
      case 'one_on_one':
        return 'Book Session';
      case 'peer_circle':
        return 'Join Peer Circle';
      case 'challenge':
        return 'Unlock Challenge';
      case 'challenge_bundle':
        return 'Get Challenge Bundle';
      default:
        return 'Purchase';
    }
  };

  const getVariantClasses = () => {
    const baseClasses = 'font-semibold transition-all duration-200 flex items-center justify-center gap-2';
    const sizeClasses = {
      sm: 'px-4 py-2 text-sm rounded-md',
      md: 'px-6 py-3 text-base rounded-lg',
      lg: 'px-8 py-4 text-lg rounded-lg',
    };

    const variantClasses = {
      primary: 'bg-amber-600 text-white hover:bg-amber-700 shadow-md hover:shadow-lg',
      secondary: 'bg-eucalyptus-600 text-white hover:bg-eucalyptus-700 shadow-md hover:shadow-lg',
      outline: 'border-2 border-amber-600 text-amber-600 hover:bg-amber-50',
    };

    return `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${
      disabled || isProcessing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
    }`;
  };

  const handlePurchase = async () => {
    if (!user) {
      if (onAuthRequired) {
        onAuthRequired();
      } else {
        showToast('Please sign in to continue', 'info');
      }
      return;
    }

    if (disabled || isProcessing) return;

    setIsProcessing(true);

    try {
      const email = user.email || profile?.email;
      if (!email) {
        showToast('Email not found. Please update your profile.', 'error');
        return;
      }

      const purchaseMetadata: Record<string, string> = {
        purchaseType: productType,
        user_id: user.id,
        ...metadata,
      };

      if (productId) {
        purchaseMetadata.product_id = productId;
      }

      if (description) {
        purchaseMetadata.name = description;
      }

      await redirectToCheckout({
        type: 'purchase',
        email,
        metadata: {
          ...purchaseMetadata,
          amount,
        },
        successUrl: successUrl || `${window.location.origin}${window.location.pathname}?success=true`,
        cancelUrl: cancelUrl || `${window.location.origin}${window.location.pathname}?canceled=true`,
      });
    } catch (error) {
      console.error('Purchase error:', error);
      showToast('Failed to start checkout. Please try again.', 'error');
      setIsProcessing(false);
    }
  };

  const displayIcon = icon || (isProcessing ? <Loader className="animate-spin" size={20} /> : <ShoppingCart size={20} />);

  return (
    <button
      onClick={handlePurchase}
      disabled={disabled || isProcessing}
      className={`${getVariantClasses()} ${className}`}
      aria-label={buttonText || getDefaultButtonText()}
    >
      {displayIcon}
      <span>{buttonText || getDefaultButtonText()}</span>
      {!user && <Lock size={16} className="ml-1" />}
    </button>
  );
}
