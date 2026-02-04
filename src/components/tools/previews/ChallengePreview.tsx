import { Target } from 'lucide-react';
import { ToolPreviewCard } from './ToolPreviewCard';

interface ChallengePreviewProps {
  challengeTitle: string;
  challengeDescription: string;
  onSignIn?: () => void;
  onUpgrade?: () => void;
  isAuthenticated: boolean;
}

export function ChallengePreview({
  challengeTitle,
  challengeDescription,
  onSignIn,
  onUpgrade,
  isAuthenticated,
}: ChallengePreviewProps) {
  return (
    <ToolPreviewCard
      title={challengeTitle}
      description={challengeDescription}
      features={[
        'Structured daily exercises designed by trauma-informed clinicians',
        'Progressive learning path building skills over time',
        'Track your progress and completion throughout the challenge',
        'Reflection prompts to deepen your understanding',
        'Practical tools you can use in daily life',
        'Access at your own pace with lifetime availability',
      ]}
      icon={<Target size={32} />}
      imagePlaceholder="bg-gradient-to-br from-amber-100 via-sand-100 to-eucalyptus-100"
      onSignIn={onSignIn}
      onUpgrade={onUpgrade}
      isAuthenticated={isAuthenticated}
    />
  );
}
