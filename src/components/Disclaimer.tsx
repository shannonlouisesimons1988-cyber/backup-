import { AlertTriangle } from 'lucide-react';

export function Disclaimer() {
  return (
    <div className="bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="flex items-center text-slate-700">
            <AlertTriangle className="mr-2 flex-shrink-0 text-amber-600" size={24} />
            <h3 className="text-lg font-semibold">Medical Disclaimer</h3>
          </div>
          <div className="max-w-4xl text-sm text-slate-600 leading-relaxed space-y-2">
            <p>
              The content provided on this website is for informational and educational purposes only and is not intended to be a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition or mental health concern.
            </p>
            <p>
              Never disregard professional medical advice or delay in seeking it because of something you have read on this website. The peer support services, integration coaching, and educational resources offered here are designed to complement, not replace, the relationship between you and your healthcare providers.
            </p>
            <p>
              If you are experiencing a medical or mental health emergency, please contact emergency services immediately or go to the nearest emergency department.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
