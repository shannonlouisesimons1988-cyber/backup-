import { useState } from 'react';
import { ChevronDown, ChevronUp, Shield, FileText, AlertTriangle, Clock, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { BackButton } from '../components/BackButton';

interface LegalPrivacyPageProps {
  onNavigate: (page: string) => void;
}

export function LegalPrivacyPage({ onNavigate }: LegalPrivacyPageProps) {
  const { user, profile, signOut } = useAuth();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const [complaintForm, setComplaintForm] = useState({
    name: profile?.full_name || '',
    email: profile?.email || '',
    complaint_type: '',
    description: '',
    follow_up_preference: 'email',
    phone: '',
    is_anonymous: false,
  });
  const [isSubmittingComplaint, setIsSubmittingComplaint] = useState(false);
  const [complaintSubmitted, setComplaintSubmitted] = useState(false);

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const handleComplaintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingComplaint(true);

    try {
      const { error } = await supabase.from('complaints').insert({
        user_id: user?.id || null,
        name: complaintForm.is_anonymous ? null : complaintForm.name,
        email: complaintForm.is_anonymous ? null : complaintForm.email,
        complaint_type: complaintForm.complaint_type,
        description: complaintForm.description,
        follow_up_preference: complaintForm.follow_up_preference,
        phone: complaintForm.phone || null,
        is_anonymous: complaintForm.is_anonymous,
        status: 'pending',
      });

      if (error) throw error;

      setComplaintSubmitted(true);
      setComplaintForm({
        name: profile?.full_name || '',
        email: profile?.email || '',
        complaint_type: '',
        description: '',
        follow_up_preference: 'email',
        phone: '',
        is_anonymous: false,
      });

      setTimeout(() => setComplaintSubmitted(false), 5000);
    } catch (error) {
      console.error('Error submitting complaint:', error);
      alert('Failed to submit complaint. Please try again or contact us directly at shannonlouisesimons@gmail.com');
    } finally {
      setIsSubmittingComplaint(false);
    }
  };

  const handleWithdrawConsent = async () => {
    if (deleteConfirmation !== 'DELETE MY ACCOUNT') {
      alert('Please type "DELETE MY ACCOUNT" exactly to confirm.');
      return;
    }

    setIsDeleting(true);
    try {
      const { error } = await supabase.from('profiles').delete().eq('id', user!.id);

      if (error) throw error;

      await supabase
        .from('complaints')
        .insert({
          user_id: user!.id,
          name: 'Account Deletion Request',
          email: profile?.email || '',
          complaint_type: 'account_deletion',
          description: `User ${profile?.email} has requested account deletion and data erasure under Right to be Forgotten.`,
          follow_up_preference: 'none',
          status: 'pending',
        });

      await signOut();
      alert('Your account deletion request has been submitted. An administrator will process your request and all data will be permanently erased.');
      onNavigate('home');
    } catch (error) {
      console.error('Error deleting account:', error);
      alert('Failed to process account deletion. Please contact shannonlouisesimons@gmail.com for assistance.');
    } finally {
      setIsDeleting(false);
    }
  };

  const Section = ({ id, title, icon: Icon, children }: any) => {
    const isExpanded = expandedSection === id;
    return (
      <div className="bg-white rounded-xl shadow-sm border border-sand-200 overflow-hidden mb-4">
        <button
          onClick={() => toggleSection(id)}
          className="w-full px-6 py-5 flex items-center justify-between hover:bg-sand-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Icon className="text-eucalyptus-600" size={24} />
            <h2 className="text-xl font-serif font-medium text-forest-900 text-left">{title}</h2>
          </div>
          {isExpanded ? (
            <ChevronUp className="text-mist-600" size={24} />
          ) : (
            <ChevronDown className="text-mist-600" size={24} />
          )}
        </button>
        {isExpanded && (
          <div className="px-6 pb-6 pt-2 border-t border-sand-100">
            {children}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center mb-4">
            <Shield className="w-12 h-12 text-eucalyptus-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-light text-forest-900 mb-4">
            Privacy, Terms & Legal Information
          </h1>
          <p className="text-lg text-mist-700 max-w-2xl mx-auto">
            Your rights, our responsibilities, and the framework that keeps your integration journey safe and supported.
          </p>
        </div>

        <div className="mb-6 bg-eucalyptus-50 border border-eucalyptus-200 rounded-xl p-6">
          <p className="text-forest-900 leading-relaxed">
            <strong>Implied Consent:</strong> By using this website and its services, you acknowledge and consent to these terms.
            You may withdraw your consent at any time using the options below.
          </p>
        </div>

        <Section id="data-retention" title="Data Retention & Privacy Policy" icon={Shield}>
          <div className="space-y-4 text-mist-800 leading-relaxed">
            <div>
              <h3 className="font-semibold text-forest-900 mb-2">Purpose of Data Collection</h3>
              <p>
                Information is saved for the duration of your active membership to provide a personalised therapeutic timeline
                and ensure safety during integration. Your data enables:
              </p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Continuity of care across sessions</li>
                <li>Risk assessment and safety monitoring</li>
                <li>Progress tracking and personalised recommendations</li>
                <li>Communication regarding your bookings and circles</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-forest-900 mb-2">Your Right to Be Forgotten</h3>
              <p>
                Users have the "Right to be Forgotten" under Australian Privacy Principles. At any time, you may use the
                "Withdraw Consent/Delete Account" button below to permanently erase your data from our secure servers.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-forest-900 mb-2">Data Security</h3>
              <p>
                Your information is protected using industry-standard encryption (AES-256) and is stored on secure,
                Australian-compliant servers. We implement:
              </p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>End-to-end encryption for sensitive data</li>
                <li>Regular security audits and monitoring</li>
                <li>Restricted access limited to authorised personnel only</li>
                <li>Compliance with Australian Privacy Principles (APPs)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-forest-900 mb-2">Data Sharing</h3>
              <p>
                We never sell your personal information. Data may only be shared:
              </p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>With your assigned facilitator for session preparation</li>
                <li>With clinic administrators for safety oversight (if applicable)</li>
                <li>With authorities if legally required or in cases of imminent risk</li>
              </ul>
            </div>

            {user && (
              <div className="mt-6 pt-6 border-t border-sand-200">
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  <Trash2 size={18} />
                  Withdraw Consent / Delete My Account
                </button>
              </div>
            )}
          </div>
        </Section>

        <Section id="terms" title="Terms of Service & Professional Boundaries" icon={FileText}>
          <div className="space-y-4 text-mist-800 leading-relaxed">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <h3 className="font-semibold text-amber-900 mb-2">The Coaching Model</h3>
              <p className="text-amber-800">
                MindAtlas facilitators frequently hold backgrounds in mental health and psychedelic therapy guidance;
                however, all support is offered in a <strong>Coaching & Integration Format</strong>. This does not
                constitute clinical medical advice, psychiatric diagnosis, or a crisis intervention service.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-forest-900 mb-2">Medical Disclaimer</h3>
              <p>
                Our services are designed to complement, not replace, your relationship with your medical doctor or
                psychiatrist. MindAtlas does not:
              </p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Provide medical advice or treatment</li>
                <li>Diagnose mental health conditions</li>
                <li>Prescribe or recommend specific substances</li>
                <li>Replace professional mental health care</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-forest-900 mb-2">Scope of Service</h3>
              <p>MindAtlas provides:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Educational resources on integration practices</li>
                <li>Peer support circles and community connection</li>
                <li>1:1 coaching sessions for integration planning</li>
                <li>Evidence-based frameworks and journaling prompts</li>
                <li>Referrals to appropriate professional services when needed</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-forest-900 mb-2">Participant Responsibilities</h3>
              <p>By using MindAtlas, you agree to:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Provide accurate health information when relevant</li>
                <li>Seek emergency services for acute crises (call 000 or Lifeline 13 11 14)</li>
                <li>Continue working with your healthcare providers</li>
                <li>Engage respectfully with facilitators and community members</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-forest-900 mb-2">Clinical Framework & Legal Alignment</h3>
              <p>
                MindAtlas supports the integration of experiences facilitated by licensed medical professionals or within legal ceremonial contexts. We value the intersection of clinical safety and traditional wisdom, providing a space for clients to process their journeys with integrity and clinical oversight.
              </p>
            </div>
          </div>
        </Section>

        <Section id="complaints" title="Complaints & Feedback" icon={AlertTriangle}>
          <div className="space-y-6">
            <p className="text-mist-800 leading-relaxed">
              We take all complaints and feedback seriously. All complaints are handled directly by the Clinical Admin.
              Upon submission, a notification is sent immediately to the lead facilitator for review at{' '}
              <a href="mailto:shannonlouisesimons@gmail.com" className="text-eucalyptus-600 hover:text-eucalyptus-700 underline">
                shannonlouisesimons@gmail.com
              </a>.
            </p>

            {complaintSubmitted ? (
              <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-lg p-6 text-center">
                <p className="text-eucalyptus-800 font-medium mb-2">Thank you for your submission</p>
                <p className="text-eucalyptus-700 text-sm">
                  Your complaint has been received and will be reviewed by our Clinical Admin within 48 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleComplaintSubmit} className="space-y-4">
                <div className="flex items-center gap-3 bg-sand-50 p-4 rounded-lg">
                  <input
                    type="checkbox"
                    id="anonymous"
                    checked={complaintForm.is_anonymous}
                    onChange={(e) => setComplaintForm({ ...complaintForm, is_anonymous: e.target.checked })}
                    className="w-4 h-4 text-eucalyptus-600 rounded focus:ring-eucalyptus-500"
                  />
                  <label htmlFor="anonymous" className="text-sm text-forest-900">
                    Submit anonymously (your contact details will not be recorded)
                  </label>
                </div>

                {!complaintForm.is_anonymous && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-forest-900 mb-2">Name</label>
                      <input
                        type="text"
                        value={complaintForm.name}
                        onChange={(e) => setComplaintForm({ ...complaintForm, name: e.target.value })}
                        required
                        className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-forest-900 mb-2">Email</label>
                      <input
                        type="email"
                        value={complaintForm.email}
                        onChange={(e) => setComplaintForm({ ...complaintForm, email: e.target.value })}
                        required
                        className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-medium text-forest-900 mb-2">Type of Concern</label>
                  <select
                    value={complaintForm.complaint_type}
                    onChange={(e) => setComplaintForm({ ...complaintForm, complaint_type: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500"
                  >
                    <option value="">Select a category</option>
                    <option value="facilitator_conduct">Facilitator Conduct</option>
                    <option value="service_quality">Service Quality</option>
                    <option value="safety_concern">Safety Concern</option>
                    <option value="privacy_breach">Privacy Breach</option>
                    <option value="billing_issue">Billing Issue</option>
                    <option value="technical_issue">Technical Issue</option>
                    <option value="general_feedback">General Feedback</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-forest-900 mb-2">Description</label>
                  <textarea
                    value={complaintForm.description}
                    onChange={(e) => setComplaintForm({ ...complaintForm, description: e.target.value })}
                    required
                    rows={6}
                    placeholder="Please provide details about your concern..."
                    className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500"
                  />
                </div>

                {!complaintForm.is_anonymous && (
                  <div>
                    <label className="block text-sm font-medium text-forest-900 mb-2">Follow-up Preference</label>
                    <select
                      value={complaintForm.follow_up_preference}
                      onChange={(e) => setComplaintForm({ ...complaintForm, follow_up_preference: e.target.value })}
                      className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500"
                    >
                      <option value="email">Email</option>
                      <option value="phone">Phone</option>
                      <option value="none">No follow-up needed</option>
                    </select>
                  </div>
                )}

                {!complaintForm.is_anonymous && complaintForm.follow_up_preference === 'phone' && (
                  <div>
                    <label className="block text-sm font-medium text-forest-900 mb-2">Phone Number</label>
                    <input
                      type="tel"
                      value={complaintForm.phone}
                      onChange={(e) => setComplaintForm({ ...complaintForm, phone: e.target.value })}
                      placeholder="Optional"
                      className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingComplaint}
                  className="w-full px-6 py-3 bg-eucalyptus-600 text-white rounded-lg hover:bg-eucalyptus-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmittingComplaint ? 'Submitting...' : 'Submit Complaint'}
                </button>
              </form>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
              <p className="text-sm text-blue-900">
                <strong>Direct Contact:</strong> For urgent matters, please email{' '}
                <a href="mailto:shannonlouisesimons@gmail.com" className="underline">shannonlouisesimons@gmail.com</a> directly.
              </p>
            </div>
          </div>
        </Section>

        <Section id="cancellation" title="24-Hour Cancellation & Risk Protocols" icon={Clock}>
          <div className="space-y-4 text-mist-800 leading-relaxed">
            <div>
              <h3 className="font-semibold text-forest-900 mb-2">Cancellation Policy</h3>
              <p>
                To respect facilitator time and maintain accessibility for the community:
              </p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li><strong>24-Hour Notice Required:</strong> Cancellations must be made at least 24 hours before your scheduled session</li>
                <li><strong>Late Cancellations:</strong> Cancellations within 24 hours are non-refundable</li>
                <li><strong>No-Shows:</strong> Missed appointments without notice will be charged in full</li>
                <li><strong>Emergency Exceptions:</strong> Medical emergencies or acute crises may be considered on a case-by-case basis</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-forest-900 mb-2">Rescheduling</h3>
              <p>
                You may reschedule your session free of charge with at least 24 hours notice. Please contact your
                facilitator or use the booking system to request an alternative time.
              </p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-semibold text-red-900 mb-2">Mandatory Reporting Protocol</h3>
              <p className="text-red-800 mb-2">
                MindAtlas facilitators are bound by duty of care responsibilities. We are required to report:
              </p>
              <ul className="list-disc list-inside ml-4 space-y-1 text-red-800">
                <li>Immediate risk to self (suicide risk)</li>
                <li>Immediate risk to others (violence risk)</li>
                <li>Suspected child abuse or neglect</li>
                <li>Elder abuse or vulnerable person at risk</li>
              </ul>
              <p className="text-red-800 mt-3 text-sm">
                In these situations, appropriate authorities will be contacted, and your safety remains our priority.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-forest-900 mb-2">Crisis Support</h3>
              <p className="mb-2">If you are experiencing a mental health crisis:</p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li><strong>Emergency:</strong> Call 000</li>
                <li><strong>Lifeline:</strong> 13 11 14 (24/7 crisis support)</li>
                <li><strong>Beyond Blue:</strong> 1300 22 4636</li>
                <li><strong>Suicide Call Back Service:</strong> 1300 659 467</li>
              </ul>
            </div>
          </div>
        </Section>
      </div>

      {showDeleteModal && user && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-8">
            <h2 className="text-2xl font-serif font-medium text-forest-900 mb-4">
              Withdraw Consent & Delete Account
            </h2>
            <div className="space-y-4 text-mist-800 mb-6">
              <p className="font-medium text-red-700">
                This action is permanent and cannot be undone.
              </p>
              <p>All of your data will be permanently erased, including:</p>
              <ul className="list-disc list-inside ml-4 space-y-1 text-sm">
                <li>Profile information and account details</li>
                <li>Integration journal entries and reflections</li>
                <li>Booking history and session notes</li>
                <li>Challenge progress and completions</li>
                <li>All communication records</li>
              </ul>
              <p className="text-sm">
                An admin will be notified at <strong>shannonlouisesimons@gmail.com</strong> to process your request.
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-forest-900 mb-2">
                Type <strong>DELETE MY ACCOUNT</strong> to confirm:
              </label>
              <input
                type="text"
                value={deleteConfirmation}
                onChange={(e) => setDeleteConfirmation(e.target.value)}
                placeholder="DELETE MY ACCOUNT"
                className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmation('');
                }}
                disabled={isDeleting}
                className="flex-1 px-6 py-3 border border-sand-300 text-forest-900 rounded-lg hover:bg-sand-50 transition-colors font-medium disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleWithdrawConsent}
                disabled={isDeleting || deleteConfirmation !== 'DELETE MY ACCOUNT'}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeleting ? 'Processing...' : 'Delete Forever'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
