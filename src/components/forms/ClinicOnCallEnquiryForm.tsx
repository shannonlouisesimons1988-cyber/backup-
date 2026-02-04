import { useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../contexts/ToastContext';
import { checkAndRecordRateLimit, RATE_LIMIT_CONFIGS } from '../../lib/rateLimit';

interface ClinicOnCallEnquiryFormProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ClinicOnCallEnquiryForm({ isOpen, onClose }: ClinicOnCallEnquiryFormProps) {
  const [clinicName, setClinicName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!clinicName.trim() || !contactName.trim() || !contactEmail.trim() || !contactPhone.trim()) {
      addToast('Please fill in all required fields', 'error');
      return;
    }

    // Check rate limiting
    const rateLimitCheck = checkAndRecordRateLimit('clinic_enquiry', RATE_LIMIT_CONFIGS.PUBLIC_FORM);
    if (!rateLimitCheck.success) {
      addToast(rateLimitCheck.message, 'error');
      return;
    }

    setSubmitting(true);

    try {
      const { error } = await supabase
        .from('clinic_oncall_enquiries')
        .insert({
          clinic_name: clinicName.trim(),
          contact_name: contactName.trim(),
          contact_email: contactEmail.trim(),
          contact_phone: contactPhone.trim(),
          message: message.trim(),
          status: 'pending',
        });

      if (error) throw error;

      addToast('Enquiry submitted successfully! We will contact you within 24 hours.', 'success');

      setClinicName('');
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setMessage('');
      onClose();
    } catch (error) {
      console.error('Error submitting enquiry:', error);
      addToast('Failed to submit enquiry. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-800">
            24-Hour On-Call Service Enquiry
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close form"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
            <h3 className="font-semibold text-teal-900 mb-2">Service Details</h3>
            <ul className="text-sm text-teal-800 space-y-1">
              <li>• $75 AUD overnight standby fee (if not used)</li>
              <li>• $100 AUD per hour per client (when activated)</li>
              <li>• One-on-one phone support</li>
              <li>• Risk escalation when needed</li>
              <li>• Next-day report to clinic if required</li>
            </ul>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Clinic/Retreat Name <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={clinicName}
              onChange={(e) => setClinicName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="Your clinic or retreat name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Contact Name <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="Your full name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Email Address <span className="text-red-600">*</span>
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="your.email@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Phone Number <span className="text-red-600">*</span>
            </label>
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="+61 XXX XXX XXX"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Additional Details (Optional)
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              rows={4}
              placeholder="Tell us about your requirements, expected dates, or any questions you have..."
            />
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm text-amber-900">
              <span className="font-semibold">Note:</span> This is a professional support service for clinics and retreats.
              We will contact you within 24 hours to discuss your requirements and arrange service details.
            </p>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-slate-700 rounded-md hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {submitting ? 'Submitting...' : 'Submit Enquiry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
