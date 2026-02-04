import { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { trackFormSubmission, trackEvent } from '../../lib/analytics';

export function PartnerReferralForm() {
  const [formData, setFormData] = useState({
    referringOrganization: '',
    referringContactName: '',
    referringContactEmail: '',
    referringContactPhone: '',
    organizationType: 'clinic' as 'clinic' | 'retreat' | 'other',
    clientFirstName: '',
    clientLastName: '',
    clientEmail: '',
    clientPhone: '',
    referralNotes: '',
    clientConsentProvided: false,
    preferredContactMethod: 'email' as 'email' | 'phone' | 'either',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (!formData.clientConsentProvided) {
      setError('Please confirm that client consent has been obtained before submitting.');
      setIsSubmitting(false);
      trackEvent('form_validation_failed', {
        form_name: 'partner_referral',
        error: 'missing_consent',
      });
      return;
    }

    trackEvent('form_started', {
      form_name: 'partner_referral',
      organization_type: formData.organizationType,
    });

    try {
      const { error: submitError } = await supabase
        .from('partner_client_referrals')
        .insert([
          {
            referring_organization: formData.referringOrganization,
            referring_contact_name: formData.referringContactName,
            referring_contact_email: formData.referringContactEmail,
            referring_contact_phone: formData.referringContactPhone || null,
            organization_type: formData.organizationType,
            client_first_name: formData.clientFirstName,
            client_last_name: formData.clientLastName,
            client_email: formData.clientEmail,
            client_phone: formData.clientPhone || null,
            referral_notes: formData.referralNotes || null,
            client_consent_provided: formData.clientConsentProvided,
            preferred_contact_method: formData.preferredContactMethod,
            status: 'pending',
          },
        ]);

      if (submitError) throw submitError;

      trackFormSubmission('partner_referral', true);
      trackEvent('partner_referral_submitted', {
        organization_type: formData.organizationType,
        preferred_contact_method: formData.preferredContactMethod,
      });

      setIsSuccess(true);
      setFormData({
        referringOrganization: '',
        referringContactName: '',
        referringContactEmail: '',
        referringContactPhone: '',
        organizationType: 'clinic',
        clientFirstName: '',
        clientLastName: '',
        clientEmail: '',
        clientPhone: '',
        referralNotes: '',
        clientConsentProvided: false,
        preferredContactMethod: 'email',
      });

      setTimeout(() => {
        setIsSuccess(false);
      }, 5000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit referral. Please try again.';
      setError(errorMessage);
      trackFormSubmission('partner_referral', false, errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="bg-white rounded-3xl p-10 shadow-sm border border-emerald-200 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-6">
          <CheckCircle2 className="text-emerald-600" size={32} />
        </div>
        <h3 className="text-2xl font-serif font-medium text-forest-900 mb-4">
          Referral Submitted Successfully
        </h3>
        <p className="text-mist-700 leading-relaxed mb-6">
          Thank you for your referral. Our team will contact the client within 24-48 hours to begin the onboarding process. You will receive a confirmation email shortly.
        </p>
        <button
          onClick={() => setIsSuccess(false)}
          className="text-eucalyptus-600 hover:text-eucalyptus-700 font-medium"
        >
          Submit Another Referral
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-10 shadow-sm border border-sand-200/50">
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-forest-900 mb-6">Your Organization Details</h3>

          <div className="space-y-4">
            <div>
              <label htmlFor="organizationType" className="block text-sm font-medium text-forest-900 mb-2">
                Organization Type <span className="text-red-500">*</span>
              </label>
              <select
                id="organizationType"
                required
                value={formData.organizationType}
                onChange={(e) => setFormData({ ...formData, organizationType: e.target.value as 'clinic' | 'retreat' | 'other' })}
                className="w-full px-4 py-3 border border-sand-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent"
              >
                <option value="clinic">Clinic</option>
                <option value="retreat">Retreat Center</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="referringOrganization" className="block text-sm font-medium text-forest-900 mb-2">
                Organization Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="referringOrganization"
                required
                value={formData.referringOrganization}
                onChange={(e) => setFormData({ ...formData, referringOrganization: e.target.value })}
                className="w-full px-4 py-3 border border-sand-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent"
                placeholder="Your clinic or retreat center name"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="referringContactName" className="block text-sm font-medium text-forest-900 mb-2">
                  Your Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="referringContactName"
                  required
                  value={formData.referringContactName}
                  onChange={(e) => setFormData({ ...formData, referringContactName: e.target.value })}
                  className="w-full px-4 py-3 border border-sand-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent"
                  placeholder="Full name"
                />
              </div>

              <div>
                <label htmlFor="referringContactEmail" className="block text-sm font-medium text-forest-900 mb-2">
                  Your Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="referringContactEmail"
                  required
                  value={formData.referringContactEmail}
                  onChange={(e) => setFormData({ ...formData, referringContactEmail: e.target.value })}
                  className="w-full px-4 py-3 border border-sand-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent"
                  placeholder="your.email@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="referringContactPhone" className="block text-sm font-medium text-forest-900 mb-2">
                Your Phone Number
              </label>
              <input
                type="tel"
                id="referringContactPhone"
                value={formData.referringContactPhone}
                onChange={(e) => setFormData({ ...formData, referringContactPhone: e.target.value })}
                className="w-full px-4 py-3 border border-sand-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent"
                placeholder="+61 4XX XXX XXX"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-sand-300 pt-8">
          <h3 className="text-xl font-semibold text-forest-900 mb-6">Client Details</h3>

          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="clientFirstName" className="block text-sm font-medium text-forest-900 mb-2">
                  Client First Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="clientFirstName"
                  required
                  value={formData.clientFirstName}
                  onChange={(e) => setFormData({ ...formData, clientFirstName: e.target.value })}
                  className="w-full px-4 py-3 border border-sand-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent"
                  placeholder="First name"
                />
              </div>

              <div>
                <label htmlFor="clientLastName" className="block text-sm font-medium text-forest-900 mb-2">
                  Client Last Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="clientLastName"
                  required
                  value={formData.clientLastName}
                  onChange={(e) => setFormData({ ...formData, clientLastName: e.target.value })}
                  className="w-full px-4 py-3 border border-sand-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent"
                  placeholder="Last name"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="clientEmail" className="block text-sm font-medium text-forest-900 mb-2">
                  Client Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="clientEmail"
                  required
                  value={formData.clientEmail}
                  onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                  className="w-full px-4 py-3 border border-sand-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent"
                  placeholder="client.email@example.com"
                />
              </div>

              <div>
                <label htmlFor="clientPhone" className="block text-sm font-medium text-forest-900 mb-2">
                  Client Phone Number
                </label>
                <input
                  type="tel"
                  id="clientPhone"
                  value={formData.clientPhone}
                  onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                  className="w-full px-4 py-3 border border-sand-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent"
                  placeholder="+61 4XX XXX XXX"
                />
              </div>
            </div>

            <div>
              <label htmlFor="preferredContactMethod" className="block text-sm font-medium text-forest-900 mb-2">
                Preferred Contact Method <span className="text-red-500">*</span>
              </label>
              <select
                id="preferredContactMethod"
                required
                value={formData.preferredContactMethod}
                onChange={(e) => setFormData({ ...formData, preferredContactMethod: e.target.value as 'email' | 'phone' | 'either' })}
                className="w-full px-4 py-3 border border-sand-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent"
              >
                <option value="email">Email</option>
                <option value="phone">Phone</option>
                <option value="either">Either</option>
              </select>
            </div>

            <div>
              <label htmlFor="referralNotes" className="block text-sm font-medium text-forest-900 mb-2">
                Referral Notes
              </label>
              <textarea
                id="referralNotes"
                rows={4}
                value={formData.referralNotes}
                onChange={(e) => setFormData({ ...formData, referralNotes: e.target.value })}
                className="w-full px-4 py-3 border border-sand-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent resize-none"
                placeholder="Please share any relevant context about the client's needs, timeline, or specific support requirements..."
              />
            </div>
          </div>
        </div>

        <div className="border-t border-sand-300 pt-8">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-6">
            <h4 className="font-semibold text-forest-900 mb-3">Consent Confirmation</h4>
            <p className="text-sm text-mist-700 mb-4">
              Before submitting this referral, please confirm that you have obtained explicit consent from the client to share their information with MindAtlas for the purpose of providing preparation and integration support.
            </p>
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={formData.clientConsentProvided}
                onChange={(e) => setFormData({ ...formData, clientConsentProvided: e.target.checked })}
                className="mt-1 w-5 h-5 border-amber-300 rounded focus:ring-2 focus:ring-amber-500 text-amber-600"
              />
              <span className="text-sm text-forest-900">
                I confirm that the client has provided explicit consent for their information to be shared with MindAtlas and to be contacted for support services. <span className="text-red-500">*</span>
              </span>
            </label>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-eucalyptus-600 text-white px-8 py-4 rounded-full font-semibold hover:bg-eucalyptus-700 disabled:bg-mist-300 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Submitting...
              </>
            ) : (
              <>
                <Send size={20} />
                Submit Referral
              </>
            )}
          </button>

          <p className="text-xs text-mist-600 text-center mt-4">
            By submitting this form, you acknowledge that all information provided is accurate and that appropriate consent has been obtained. All data is handled in accordance with Australian privacy standards.
          </p>
        </div>
      </div>
    </form>
  );
}
