import { Users, FileText, Shield, Clock } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { PartnerReferralForm } from '../components/forms/PartnerReferralForm';

interface PartnerReferralPageProps {
  onNavigate: (page: string) => void;
}

export function PartnerReferralPage({ onNavigate }: PartnerReferralPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute top-20 left-10 w-72 h-72 bg-eucalyptus-400 rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-sand-300 rounded-full blur-3xl"></div>
      </div>

      <div className="relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <BackButton onNavigate={onNavigate} />

          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center mb-6">
              <Users className="w-12 h-12 text-eucalyptus-600" strokeWidth={1.5} />
            </div>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-light text-forest-900 mb-6 leading-tight tracking-tight">
              Refer a Client or Participant
            </h1>
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto mb-8"></div>
            <p className="text-lg text-mist-700 max-w-3xl mx-auto leading-relaxed">
              Partner with MindAtlas to provide your clients with nurse-led preparation and integration support. Complete the secure referral form below to begin the onboarding process.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-sand-200/50">
              <div className="bg-eucalyptus-100 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                <FileText className="text-eucalyptus-700" size={24} strokeWidth={1.5} />
              </div>
              <h3 className="font-semibold text-forest-900 mb-2">Secure Submission</h3>
              <p className="text-sm text-mist-700 leading-relaxed">
                All referrals are submitted securely and handled according to Australian privacy standards.
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-sand-200/50">
              <div className="bg-teal-100 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                <Clock className="text-teal-700" size={24} strokeWidth={1.5} />
              </div>
              <h3 className="font-semibold text-forest-900 mb-2">Quick Response</h3>
              <p className="text-sm text-mist-700 leading-relaxed">
                Our team will contact the client within 24-48 hours to begin onboarding.
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-sand-200/50">
              <div className="bg-amber-100 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                <Shield className="text-amber-700" size={24} strokeWidth={1.5} />
              </div>
              <h3 className="font-semibold text-forest-900 mb-2">Consent Required</h3>
              <p className="text-sm text-mist-700 leading-relaxed">
                Please ensure client consent has been obtained before submitting this form.
              </p>
            </div>
          </div>

          <PartnerReferralForm />

          <div className="mt-12 bg-slate-50 rounded-2xl p-8 border border-slate-200">
            <h3 className="font-semibold text-forest-900 mb-4">What Happens Next?</h3>
            <ol className="space-y-3 text-mist-700">
              <li className="flex items-start gap-3">
                <span className="bg-eucalyptus-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">1</span>
                <span>You submit the referral form with client consent confirmation</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="bg-eucalyptus-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">2</span>
                <span>Our team receives the referral and reviews the information</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="bg-eucalyptus-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">3</span>
                <span>We contact the client within 24-48 hours to begin the onboarding process</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="bg-eucalyptus-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">4</span>
                <span>The client completes consent, safety screening, and orientation</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="bg-eucalyptus-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">5</span>
                <span>We provide preparation and integration support aligned with your therapeutic framework</span>
              </li>
            </ol>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-mist-600">
              Questions about the referral process?{' '}
              <button
                onClick={() => onNavigate('ask-question')}
                className="text-eucalyptus-600 hover:text-eucalyptus-700 font-medium underline"
              >
                Contact us
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
