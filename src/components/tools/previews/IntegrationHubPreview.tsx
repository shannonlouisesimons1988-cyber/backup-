import { BookOpen } from 'lucide-react';
import { ToolPreviewCard } from './ToolPreviewCard';

interface IntegrationHubPreviewProps {
  onSignIn?: () => void;
  onUpgrade?: () => void;
  isAuthenticated: boolean;
}

export function IntegrationHubPreview({
  onSignIn,
  onUpgrade,
  isAuthenticated,
}: IntegrationHubPreviewProps) {
  return (
    <ToolPreviewCard
      title="Integration Hub"
      description="Your personal dashboard bringing together all aspects of your healing journey. Access your session notes, journal entries, bookings, assessments, and insights in one integrated space."
      features={[
        'View upcoming bookings and session schedule at a glance',
        'Access all your journal entries and integration reflections',
        'Review daily prompt responses and intentional goals',
        'See mood tracking data and wellbeing trends',
        'Access core beliefs and modality matcher results',
        'Receive facilitator notes and personalized guidance',
        'Download resources and track challenge progress',
      ]}
      icon={<BookOpen size={32} />}
      imagePlaceholder="bg-gradient-to-br from-sand-100 via-eucalyptus-100 to-teal-100"
      onSignIn={onSignIn}
      onUpgrade={onUpgrade}
      isAuthenticated={isAuthenticated}
    />
  );
}
