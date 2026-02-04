import { Users, Heart, MessageCircle, Shield, Sparkles } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { PurchaseButton } from '../components/PurchaseButton';

interface PeerCirclesInfoPageProps {
  onNavigate: (page: string) => void;
}

export function PeerCirclesInfoPage({ onNavigate }: PeerCirclesInfoPageProps) {
  return (
    <>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .fade-in {
          animation: fadeIn 0.5s ease-in;
        }
      `}</style>
      <div className="bg-gradient-to-b from-stone-50 to-white min-h-screen">
        <div className="relative overflow-hidden bg-forest-900">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: 'url(https://images.pexels.com/photos/1157394/pexels-photo-1157394.jpeg?auto=compress&cs=tinysrgb&w=1920)',
              filter: 'blur(2px)',
              transform: 'scale(1.1)'
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-forest-900/70 via-forest-900/60 to-forest-900/80"></div>
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 fade-in">
            <div className="text-center">
              <Users className="w-16 h-16 text-eucalyptus-300 mx-auto mb-6 drop-shadow-lg" />
              <h1 className="text-4xl md:text-5xl font-serif font-light text-white mb-6 drop-shadow-lg">
                Peer Circles
              </h1>
              <p className="text-xl text-white/95 max-w-3xl mx-auto leading-relaxed drop-shadow">
                Connect with others on similar journeys through facilitated peer support circles.
                Share experiences, insights, and mutual support in safe, confidential spaces.
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            What Are Peer Circles?
          </h2>
          <p className="text-gray-600 leading-relaxed mb-6">
            Peer circles are small, facilitated groups where individuals come together to share
            their experiences, challenges, and insights from their psychedelic journeys. These
            circles provide a supportive environment for processing experiences, learning from
            others, and building meaningful connections.
          </p>
          <p className="text-gray-600 leading-relaxed">
            Unlike therapy or professional counseling, peer circles are mutual support spaces where
            participants share equally, offering and receiving support through lived experience and
            collective wisdom.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="flex items-center mb-4">
              <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mr-4">
                <Heart className="text-blue-700" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Emotional Support
              </h3>
            </div>
            <p className="text-gray-600 mb-4">
              Find understanding and validation from others who have walked similar paths.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li>• Shared experiences</li>
              <li>• Mutual understanding</li>
              <li>• Emotional validation</li>
              <li>• Compassionate listening</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="flex items-center mb-4">
              <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mr-4">
                <MessageCircle className="text-green-700" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Collective Wisdom
              </h3>
            </div>
            <p className="text-gray-600 mb-4">
              Learn from diverse perspectives and integration approaches.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li>• Different perspectives</li>
              <li>• Practical strategies</li>
              <li>• Integration techniques</li>
              <li>• Problem-solving together</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="flex items-center mb-4">
              <div className="bg-amber-100 w-12 h-12 rounded-full flex items-center justify-center mr-4">
                <Shield className="text-amber-700" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Safe Container
              </h3>
            </div>
            <p className="text-gray-600 mb-4">
              All circles maintain strict confidentiality and respect for each member.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li>• Confidential sharing</li>
              <li>• Non-judgmental space</li>
              <li>• Clear agreements</li>
              <li>• Trained facilitators</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="flex items-center mb-4">
              <div className="bg-purple-100 w-12 h-12 rounded-full flex items-center justify-center mr-4">
                <Users className="text-purple-700" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Community Connection
              </h3>
            </div>
            <p className="text-gray-600 mb-4">
              Build lasting connections with like-minded individuals on similar paths.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li>• Meaningful relationships</li>
              <li>• Ongoing support network</li>
              <li>• Reduced isolation</li>
              <li>• Shared growth journey</li>
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">
            Circle Format & Structure
          </h3>
          <div className="space-y-4 text-gray-600">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Group Size</h4>
              <p>Peer groups are a minimum of 5 participants and a maximum of 12 participants.</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Duration</h4>
              <p>Sessions run for 60–80 minutes.</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Frequency</h4>
              <p>Circles typically meet weekly or bi-weekly, with some ongoing groups meeting monthly.</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Facilitation</h4>
              <p>Each circle is guided by trained facilitators who ensure a safe, balanced, and productive environment.</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 rounded-lg shadow-lg border-2 border-teal-200 p-8 md:p-12 mb-8">
          <div className="text-center mb-8">
            <Sparkles className="w-12 h-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Join a Peer Circle
            </h2>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto">
              Connect with others on similar integration journeys through facilitated peer support
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-xl shadow-md border-2 border-teal-200 p-8">
              <div className="text-center mb-6">
                <div className="flex items-baseline justify-center mb-2">
                  <span className="text-5xl font-bold text-gray-900">$27 AUD</span>
                  <span className="text-gray-600 ml-2">per session</span>
                </div>
                <p className="text-sm text-gray-600">Sessions run for 60–80 minutes.</p>
              </div>

              <div className="space-y-4 mb-8">
                <div className="flex items-start">
                  <span className="text-green-600 mr-3 mt-1">✓</span>
                  <div>
                    <p className="font-semibold text-gray-900">Small Group Size</p>
                    <p className="text-gray-600 text-sm">Peer groups are a minimum of 5 participants and a maximum of 12 participants.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <span className="text-green-600 mr-3 mt-1">✓</span>
                  <div>
                    <p className="font-semibold text-gray-900">Trained Facilitators</p>
                    <p className="text-gray-600 text-sm">Experienced guides ensure safe, productive sessions</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <span className="text-green-600 mr-3 mt-1">✓</span>
                  <div>
                    <p className="font-semibold text-gray-900">Confidential Space</p>
                    <p className="text-gray-600 text-sm">What's shared in circle stays in circle</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <span className="text-green-600 mr-3 mt-1">✓</span>
                  <div>
                    <p className="font-semibold text-gray-900">Weekly or Bi-weekly Options</p>
                    <p className="text-gray-600 text-sm">Choose the frequency that works for you</p>
                  </div>
                </div>
              </div>

              <PurchaseButton
                productType="peer_circle"
                amount={2700}
                buttonText="Join Peer Circle"
                variant="secondary"
                size="lg"
                className="w-full"
                successUrl={`${window.location.origin}/peer-circles?success=true`}
                cancelUrl={`${window.location.origin}/peer-circles-info?canceled=true`}
              />

              <p className="text-center text-gray-600 mt-4 text-sm">
                Secure payment • Includes GST
              </p>
            </div>
          </div>
        </div>

        <div className="bg-stone-100 border border-stone-200 rounded-lg p-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Getting Started
          </h3>
          <p className="text-gray-600 leading-relaxed mb-4">
            Interested in joining a peer circle? We offer both themed circles focusing on specific
            topics (such as grief work, creativity, or spiritual emergence) and general integration
            circles for broader support.
          </p>
          <p className="text-gray-600 leading-relaxed">
            Sign in to view available circles, read more about our facilitators, and join a
            community of supportive peers on the integration journey.
          </p>
        </div>
      </div>
      </div>
    </>
  );
}
