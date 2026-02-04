import { Target } from 'lucide-react';
import { ToolPreviewCard } from './ToolPreviewCard';

interface ModalityMatcherPreviewProps {
  onSignIn?: () => void;
  onUpgrade?: () => void;
  isAuthenticated: boolean;
}

export function ModalityMatcherPreview({
  onSignIn,
  onUpgrade,
  isAuthenticated,
}: ModalityMatcherPreviewProps) {
  return (
    <ToolPreviewCard
      title="Modality Matcher"
      description="Find the therapeutic approach that resonates with your unique healing style. Discover whether Somatic, ACT, IFS, or Flow therapy aligns best with your needs."
      features={[
        '8 thoughtfully crafted questions about your healing preferences',
        'Learn which modality matches your natural style',
        'Understand how Somatic, ACT, IFS, and Flow therapies work',
        'Get personalized recommendations based on your results',
        'Discover tools and practices aligned with your modality',
        'Save your results and revisit as your journey evolves',
      ]}
      icon={<Target size={32} />}
      imagePlaceholder="bg-gradient-to-br from-eucalyptus-100 via-sand-100 to-amber-100"
      onSignIn={onSignIn}
      onUpgrade={onUpgrade}
      isAuthenticated={isAuthenticated}
    />
  );
}
