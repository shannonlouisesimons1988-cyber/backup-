import { X, AlertTriangle, Phone, FileText } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface EmergencyEscalationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EmergencyEscalationModal({ isOpen, onClose }: EmergencyEscalationModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      modalRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 z-[10002] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="escalation-title"
    >
      <div
        ref={modalRef}
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        <div className="sticky top-0 bg-white border-b border-sand-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-red-100 p-2 rounded-full">
              <AlertTriangle className="text-red-600" size={24} />
            </div>
            <h2 id="escalation-title" className="text-2xl font-serif font-light text-forest-900">
              Emergency Escalation Pathway
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-mist-600 hover:text-forest-900 transition-colors"
            aria-label="Close emergency escalation modal"
          >
            <X size={24} />
          </button>
        </div>

        <div className="px-6 py-6 space-y-6">
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r">
            <h3 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
              <Phone size={18} />
              Life-Threatening Emergency
            </h3>
            <p className="text-red-800 mb-3">
              If someone is in immediate danger or experiencing a life-threatening emergency:
            </p>
            <div className="bg-white rounded-lg p-4 border border-red-200">
              <p className="text-3xl font-bold text-red-600 mb-1">000</p>
              <p className="text-sm text-red-700">Emergency Services (Police, Ambulance, Fire)</p>
            </div>
          </div>

          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r">
            <h3 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
              <Phone size={18} />
              NSW Mental Health Crisis Support
            </h3>
            <p className="text-amber-800 mb-3">
              For urgent mental health support and crisis intervention:
            </p>
            <div className="bg-white rounded-lg p-4 border border-amber-200">
              <p className="text-2xl font-bold text-amber-600 mb-1">1800 011 511</p>
              <p className="text-sm text-amber-700">NSW Mental Health Line (24/7)</p>
              <p className="text-xs text-mist-600 mt-2">
                Free, confidential telephone triage service for NSW residents
              </p>
            </div>
          </div>

          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r">
            <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
              <Phone size={18} />
              Clinical Supervisor Contact
            </h3>
            <p className="text-blue-800 mb-3">
              Contact your on-call clinical supervisor for guidance on risk assessment and escalation:
            </p>
            <div className="bg-white rounded-lg p-4 border border-blue-200">
              <p className="text-sm text-blue-700 mb-1">Review your supervision agreement for:</p>
              <ul className="text-sm text-mist-700 space-y-1 ml-4 list-disc">
                <li>On-call supervisor contact details</li>
                <li>After-hours escalation procedures</li>
                <li>Clinical governance protocols</li>
              </ul>
            </div>
          </div>

          <div className="bg-eucalyptus-50 border-l-4 border-eucalyptus-500 p-4 rounded-r">
            <h3 className="font-semibold text-eucalyptus-900 mb-2 flex items-center gap-2">
              <FileText size={18} />
              Documentation Requirements
            </h3>
            <p className="text-eucalyptus-800 mb-3">
              After escalation, ensure you complete:
            </p>
            <div className="bg-white rounded-lg p-4 border border-eucalyptus-200">
              <ul className="text-sm text-mist-700 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-eucalyptus-600 font-bold">1.</span>
                  <span>Risk flag in system with detailed notes and severity level</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-eucalyptus-600 font-bold">2.</span>
                  <span>Clinical notes documenting assessment, actions taken, and rationale</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-eucalyptus-600 font-bold">3.</span>
                  <span>Notification to clinical supervisor within required timeframe</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-eucalyptus-600 font-bold">4.</span>
                  <span>Follow-up plan and safety planning documentation</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="bg-mist-50 border border-mist-300 p-4 rounded-lg">
            <h3 className="font-semibold text-forest-900 mb-2">Additional Resources</h3>
            <div className="text-sm text-mist-700 space-y-2">
              <div>
                <span className="font-medium">Lifeline:</span> 13 11 14 (24/7 crisis support)
              </div>
              <div>
                <span className="font-medium">Suicide Call Back Service:</span> 1300 659 467
              </div>
              <div>
                <span className="font-medium">Kids Helpline:</span> 1800 55 1800 (ages 5-25)
              </div>
              <div>
                <span className="font-medium">Beyond Blue:</span> 1300 22 4636
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-sand-50 border-t border-sand-200 px-6 py-4">
          <button
            onClick={onClose}
            className="w-full bg-eucalyptus-600 hover:bg-eucalyptus-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
