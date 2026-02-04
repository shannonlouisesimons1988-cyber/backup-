import { Lock, ArrowRight } from 'lucide-react';

interface ToolPreviewCardProps {
  title: string;
  description: string;
  features: string[];
  icon: React.ReactNode;
  imagePlaceholder?: string;
  onSignIn?: () => void;
  onUpgrade?: () => void;
  isAuthenticated: boolean;
}

export function ToolPreviewCard({
  title,
  description,
  features,
  icon,
  imagePlaceholder = 'bg-gradient-to-br from-eucalyptus-100 to-sand-100',
  onSignIn,
  onUpgrade,
  isAuthenticated,
}: ToolPreviewCardProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sand-50 to-eucalyptus-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Preview Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-sand-200 overflow-hidden">
          {/* Image/Visual Preview */}
          <div className={`h-64 ${imagePlaceholder} flex items-center justify-center relative`}>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-eucalyptus-600 opacity-20" style={{ transform: 'scale(3)' }}>
                {icon}
              </div>
            </div>
            <div className="relative bg-white/90 backdrop-blur-sm px-6 py-3 rounded-full flex items-center gap-2 shadow-lg">
              <Lock className="text-eucalyptus-600" size={20} />
              <span className="font-medium text-forest-900">Preview Mode</span>
            </div>
          </div>

          {/* Content */}
          <div className="p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="text-eucalyptus-600 flex-shrink-0">
                {icon}
              </div>
              <div>
                <h1 className="text-3xl font-serif font-semibold text-forest-900 mb-3">
                  {title}
                </h1>
                <p className="text-lg text-mist-700 leading-relaxed">
                  {description}
                </p>
              </div>
            </div>

            {/* Features List */}
            <div className="bg-sand-50 rounded-xl p-6 mb-8 border border-sand-200">
              <h3 className="font-medium text-forest-900 mb-4 flex items-center gap-2">
                <Lock size={18} className="text-eucalyptus-600" />
                What you'll unlock:
              </h3>
              <ul className="space-y-3">
                {features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3 text-mist-700">
                    <ArrowRight size={18} className="text-eucalyptus-600 flex-shrink-0 mt-1" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              {!isAuthenticated && onSignIn && (
                <button
                  onClick={onSignIn}
                  className="flex-1 bg-eucalyptus-600 text-white px-6 py-4 rounded-lg font-medium hover:bg-eucalyptus-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <Lock size={20} />
                  Sign In to Unlock
                </button>
              )}
              {isAuthenticated && onUpgrade && (
                <button
                  onClick={onUpgrade}
                  className="flex-1 bg-eucalyptus-600 text-white px-6 py-4 rounded-lg font-medium hover:bg-eucalyptus-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <Lock size={20} />
                  Upgrade to Unlock
                </button>
              )}
            </div>

            {/* Additional Info */}
            <div className="mt-6 text-center">
              <p className="text-sm text-mist-600">
                This tool is available with a Weekly Membership or 15-Week Program
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
