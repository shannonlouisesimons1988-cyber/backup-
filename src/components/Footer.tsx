import { useState } from 'react';
import { Mail, Send } from 'lucide-react';

interface FooterProps {
  onNavigate?: (page: string) => void;
}

export function Footer({ onNavigate }: FooterProps = {}) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 5000);
  };

  const handleLinkClick = (e: React.MouseEvent, page: string) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(page);
    }
  };

  return (
    <footer className="bg-forest-900 text-sand-100 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-t border-mist-700/30 pt-8">
          <div className="mb-8 bg-eucalyptus-900/30 backdrop-blur-sm rounded-2xl p-8 border border-eucalyptus-700/30">
            <div className="max-w-2xl mx-auto text-center">
              <Mail className="w-10 h-10 text-eucalyptus-300 mx-auto mb-4" />
              <h3 className="text-xl md:text-2xl font-serif font-medium text-eucalyptus-200 mb-3">
                Stay Connected
              </h3>
              <p className="text-sand-200 leading-relaxed mb-6">
                Join the MindAtlas community. Receive our 'Grounding in the Gap' guide and stay updated on upcoming Peer Circles.
              </p>

              {subscribed ? (
                <div className="bg-eucalyptus-800/50 border border-eucalyptus-600 rounded-lg p-4">
                  <p className="text-eucalyptus-200 font-medium">Thank you! Check your inbox soon.</p>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Your email address"
                    className="flex-1 px-4 py-3 rounded-lg bg-white/90 text-forest-900 placeholder-mist-600 border border-sand-300 focus:outline-none focus:ring-2 focus:ring-eucalyptus-400"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 bg-eucalyptus-600 text-white rounded-lg font-medium hover:bg-eucalyptus-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                  >
                    <Send size={18} />
                    Join Us
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-eucalyptus-300 mb-3">Acknowledgement of Country</h3>
            <p className="text-sand-200 leading-relaxed max-w-4xl">
              MindAtlas acknowledges the Traditional Custodians of the lands on which we live, work, and connect. We pay our respects to Elders past, present, and emerging, and recognise the deep connection that First Nations peoples have to Country, culture, and community. We honour the wisdom held in traditional healing practices and acknowledge that sovereignty was never ceded.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-eucalyptus-300 mb-3">Our Commitment to Inclusivity</h3>
            <p className="text-sand-200 leading-relaxed max-w-4xl">
              MindAtlas is a space for all people, regardless of gender identity, sexual orientation, cultural background, ability, neurodiversity, or lived experience. We believe healing is not linear, and that every journey is valid. You are welcome here as you are.
            </p>
          </div>

          <div className="text-center pt-6 border-t border-mist-700/30">
            <div className="flex flex-wrap justify-center gap-4 mb-4 text-xs">
              <a href="#" onClick={(e) => handleLinkClick(e, 'legal-privacy')} className="text-sand-300/80 hover:text-eucalyptus-300 transition-colors">
                Privacy Policy
              </a>
              <span className="text-sand-500/50">|</span>
              <a href="#" onClick={(e) => handleLinkClick(e, 'legal-privacy')} className="text-sand-300/80 hover:text-eucalyptus-300 transition-colors">
                Terms of Service
              </a>
              <span className="text-sand-500/50">|</span>
              <a href="#" onClick={(e) => handleLinkClick(e, 'faq')} className="text-sand-300/80 hover:text-eucalyptus-300 transition-colors">
                FAQ
              </a>
            </div>
            <p className="text-xs text-sand-300/80">
              &copy; 2026 MindAtlas. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
