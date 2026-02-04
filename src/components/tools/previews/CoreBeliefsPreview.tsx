import { Brain } from 'lucide-react';
import { ToolPreviewCard } from './ToolPreviewCard';

interface CoreBeliefsPreviewProps {
  onSignIn?: () => void;
  onUpgrade?: () => void;
  isAuthenticated: boolean;
}

export function CoreBeliefsPreview({
  onSignIn,
  onUpgrade,
  isAuthenticated,
}: CoreBeliefsPreviewProps) {
  return (
    <ToolPreviewCard
      title="Core Beliefs Identifier"
      description="Discover the protective beliefs that have kept you safe and the adaptive truths that can guide your healing. A 40-question assessment to illuminate your inner landscape."
      features={[
        '40 carefully designed questions exploring protective and adaptive beliefs',
        'Identify patterns like abandonment fears, perfectionism, and self-worth',
        'Detailed results showing your belief profile across 10 categories',
        'Visual charts to understand your protective vs. adaptive balance',
        'Personalized insights and recommendations for growth',
        'Save and review your results over time to track shifts',
      ]}
      icon={<Brain size={32} />}
      imagePlaceholder="bg-gradient-to-br from-blue-100 via-eucalyptus-100 to-teal-100"
      onSignIn={onSignIn}
      onUpgrade={onUpgrade}
      isAuthenticated={isAuthenticated}
    />
  );
}
