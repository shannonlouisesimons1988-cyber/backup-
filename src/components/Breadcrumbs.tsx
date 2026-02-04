import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  page: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  onNavigate: (page: string) => void;
}

export function Breadcrumbs({ items, onNavigate }: BreadcrumbsProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex items-center gap-2 text-sm">
        <li>
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center text-mist-600 hover:text-eucalyptus-600 transition-colors"
            aria-label="Home"
          >
            <Home size={16} />
          </button>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={item.page} className="flex items-center gap-2">
              <ChevronRight size={16} className="text-mist-400" aria-hidden="true" />
              {isLast ? (
                <span className="text-forest-900 font-medium" aria-current="page">
                  {item.label}
                </span>
              ) : (
                <button
                  onClick={() => onNavigate(item.page)}
                  className="text-mist-600 hover:text-eucalyptus-600 transition-colors"
                >
                  {item.label}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function getBreadcrumbs(currentPage: string): BreadcrumbItem[] {
  const breadcrumbMap: Record<string, BreadcrumbItem[]> = {
    'challenge-self-compassion': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Self-Compassion', page: 'challenge-self-compassion' },
    ],
    'challenge-setting-boundaries': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Setting Boundaries', page: 'challenge-setting-boundaries' },
    ],
    'challenge-negative-thinking': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Negative Thinking', page: 'challenge-negative-thinking' },
    ],
    'challenge-gratitude': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Gratitude', page: 'challenge-gratitude' },
    ],
    'challenge-social-connection': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Social Connection', page: 'challenge-social-connection' },
    ],
    'challenge-knowing-self': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Knowing Self', page: 'challenge-knowing-self' },
    ],
    'challenge-motivation': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Motivation', page: 'challenge-motivation' },
    ],
    'challenge-sleep': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Sleep', page: 'challenge-sleep' },
    ],
    'challenge-intrusive-thoughts': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Intrusive Thoughts', page: 'challenge-intrusive-thoughts' },
    ],
    'challenge-finding-joy': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Finding Joy', page: 'challenge-finding-joy' },
    ],
    'challenge-hypervigilance': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Hypervigilance', page: 'challenge-hypervigilance' },
    ],
    'challenge-somatic-reset': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Somatic Reset', page: 'challenge-somatic-reset' },
    ],
    'challenge-anger-management': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Anger Management', page: 'challenge-anger-management' },
    ],
    'challenge-managing-overwhelm': [
      { label: 'Challenges', page: 'challenges' },
      { label: 'Managing Overwhelm', page: 'challenge-managing-overwhelm' },
    ],
    'act-reflection': [
      { label: 'Prompts', page: 'prompts' },
      { label: 'ACT Reflection', page: 'act-reflection' },
    ],
    'ace-reflection': [
      { label: 'Prompts', page: 'prompts' },
      { label: 'ACE Reflection', page: 'ace-reflection' },
    ],
    'somatic-reflection': [
      { label: 'Prompts', page: 'prompts' },
      { label: 'Somatic Reflection', page: 'somatic-reflection' },
    ],
    'ifs-reflection': [
      { label: 'Prompts', page: 'prompts' },
      { label: 'IFS Reflection', page: 'ifs-reflection' },
    ],
    'multi-framework': [
      { label: 'Prompts', page: 'prompts' },
      { label: 'Multi-Framework', page: 'multi-framework' },
    ],
    'daily-prompts': [
      { label: 'Prompts', page: 'prompts' },
      { label: 'Daily Prompts', page: 'daily-prompts' },
    ],
    'integration-cards': [
      { label: 'Integration', page: 'integration' },
      { label: 'Integration Cards', page: 'integration-cards' },
    ],
    'books-articles': [
      { label: 'Education', page: 'education' },
      { label: 'Books & Articles', page: 'books-articles' },
    ],
    'videos-talks': [
      { label: 'Education', page: 'education' },
      { label: 'Videos & Talks', page: 'videos-talks' },
    ],
    'podcasts-audio': [
      { label: 'Education', page: 'education' },
      { label: 'Podcasts & Audio', page: 'podcasts-audio' },
    ],
    'evidence-education': [
      { label: 'Education', page: 'education' },
      { label: 'Evidence & Education', page: 'evidence-education' },
    ],
    'join-peer-circle': [
      { label: 'Peer Circles Info', page: 'peer-circles-info' },
      { label: 'Join Circle', page: 'join-peer-circle' },
    ],
    'shannon-bookings': [
      { label: 'One-on-One', page: 'one-on-one' },
      { label: 'Book with Shannon', page: 'shannon-bookings' },
    ],
    'partner-referral': [
      { label: 'Partnerships', page: 'partnerships' },
      { label: 'Referral', page: 'partner-referral' },
    ],
    'partnership-login': [
      { label: 'Partnerships', page: 'partnerships' },
      { label: 'Login', page: 'partnership-login' },
    ],
    'id-core-belief-results': [
      { label: 'Core Beliefs', page: 'id-core-beliefs' },
      { label: 'Results', page: 'id-core-belief-results' },
    ],
  };

  return breadcrumbMap[currentPage] || [];
}
