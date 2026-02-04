import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
  onNavigate?: (page: string) => void;
  label?: string;
}

export function BackButton({ onNavigate, label = 'Back' }: BackButtonProps) {
  const handleBack = () => {
    if (onNavigate) {
      onNavigate('home');
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = '/';
    }
  };

  return (
    <button
      onClick={handleBack}
      className="inline-flex items-center gap-2 text-mist-600 hover:text-forest-900 transition-colors group mb-6"
    >
      <div className="bg-sand-100 w-9 h-9 rounded-full flex items-center justify-center group-hover:bg-eucalyptus-100 transition-colors shadow-sm">
        <ArrowLeft size={18} strokeWidth={2} />
      </div>
      <span className="font-medium">{label}</span>
    </button>
  );
}
