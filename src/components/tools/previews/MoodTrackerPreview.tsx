import { Heart } from 'lucide-react';
import { ToolPreviewCard } from './ToolPreviewCard';

interface MoodTrackerPreviewProps {
  onSignIn?: () => void;
  onUpgrade?: () => void;
  isAuthenticated: boolean;
}

export function MoodTrackerPreview({
  onSignIn,
  onUpgrade,
  isAuthenticated,
}: MoodTrackerPreviewProps) {
  return (
    <ToolPreviewCard
      title="Mood Tracker"
      description="Track your emotional patterns and discover insights about your wellbeing journey. Monitor mood trends, energy levels, and window of tolerance over time."
      features={[
        'Daily mood and energy check-ins with visual scales',
        'Track your window of tolerance (hyperaroused, calm, hypoaroused)',
        'Tag emotions and add personal notes for context',
        'Interactive trends and insights with visual charts',
        'Built-in grounding exercises for regulation',
        'Long-term pattern analysis to understand your cycles',
      ]}
      icon={<Heart size={32} />}
      imagePlaceholder="bg-gradient-to-br from-teal-100 via-eucalyptus-100 to-sand-100"
      onSignIn={onSignIn}
      onUpgrade={onUpgrade}
      isAuthenticated={isAuthenticated}
    />
  );
}
