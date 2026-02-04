import { Phone, AlertCircle } from 'lucide-react';

export function EmergencyHelp() {
  return (
    <div className="bg-red-50 border-t border-red-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
          <div className="flex items-center text-red-800">
            <AlertCircle className="mr-2 flex-shrink-0" size={24} />
            <span className="font-semibold">In Crisis?</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
            <a
              href="tel:131114"
              className="flex items-center text-red-800 hover:text-red-900 font-medium"
            >
              <Phone size={16} className="mr-1" />
              Lifeline: 13 11 14
            </a>
            <span className="hidden sm:inline text-red-400">|</span>
            <a
              href="tel:1300224636"
              className="text-red-800 hover:text-red-900 font-medium"
            >
              Beyond Blue: 1300 22 4636
            </a>
            <span className="hidden sm:inline text-red-400">|</span>
            <a
              href="tel:000"
              className="text-red-800 hover:text-red-900 font-medium"
            >
              Emergency: 000
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
