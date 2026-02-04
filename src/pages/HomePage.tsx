import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { AuthModal } from '../components/auth/AuthModal';
import { Heart, Compass, Users, BookOpen, Calendar, Download, Sparkles, Shield, Mountain } from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { user, profile } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const handleGetStarted = () => {
    if (user) {
      if (profile?.role === 'admin') {
        onNavigate('admin-dashboard');
      } else if (profile?.role === 'clinic') {
        onNavigate('clinic-dashboard');
      } else if (profile?.role === 'facilitator') {
        onNavigate('facilitator-dashboard');
      } else {
        onNavigate('hub');
      }
    } else {
      setAuthModalOpen(true);
    }
  };

  const handleAuthSuccess = () => {
    setTimeout(() => {
      if (profile?.role === 'admin') {
        onNavigate('admin-dashboard');
      } else if (profile?.role === 'clinic') {
        onNavigate('clinic-dashboard');
      } else if (profile?.role === 'facilitator') {
        onNavigate('facilitator-dashboard');
      } else {
        onNavigate('hub');
      }
    }, 100);
  };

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
      <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-fixed"
          style={{
            backgroundImage: 'url(https://images.pexels.com/photos/714258/pexels-photo-714258.jpeg?auto=compress&cs=tinysrgb&w=1920)',
            zIndex: 0
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-forest-900/40 via-forest-900/50 to-sand-50"></div>
        </div>

        <div className="relative z-10 fade-in">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="text-center mb-32">
              <div className="inline-flex items-center justify-center mb-8">
                <Mountain className="w-12 h-12 text-white drop-shadow-lg" strokeWidth={1.5} />
              </div>

              <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-light text-white mb-10 leading-tight tracking-tight drop-shadow-lg">
                A gentle space for psychedelic preparation, integration, and emotional healing
              </h1>

              <h2 className="text-xl md:text-2xl lg:text-3xl font-light text-white/95 mb-12 leading-relaxed tracking-wide px-4 drop-shadow-md max-w-4xl mx-auto">
                Founded by Mental Health Nurses to support your own healing work and personal integration process
              </h2>

              <div className="max-w-2xl mx-auto space-y-6 text-lg md:text-xl leading-relaxed mb-12">
                <p className="text-white font-light text-2xl drop-shadow-lg">Take a breath. You're in the right place.</p>
                <p className="text-3xl text-white font-light drop-shadow-lg">Let's change insights into lasting action.</p>
              </div>

              <div className="h-px w-24 bg-gradient-to-r from-transparent via-white/50 to-transparent mx-auto my-12"></div>

              <p className="max-w-3xl mx-auto text-lg md:text-xl text-white/95 leading-relaxed mb-10 drop-shadow">
                MindAtlas is a trauma-informed, evidence-based support platform for people preparing for, navigating, or integrating psychedelic experiences. Whether you're seeking clarity, grounding, emotional processing, or community, this space is designed to meet you gently, at your pace.
              </p>

              <p className="text-xl md:text-2xl text-white mb-14 font-light drop-shadow-lg">You don't have to do this alone.</p>

              <button
                onClick={handleGetStarted}
                className="bg-amber-600 text-white px-10 py-4 rounded-full text-lg hover:bg-amber-700 transition-all duration-300 shadow-lg hover:shadow-xl font-medium transform hover:scale-105"
              >
                {user ? 'Go to Integration Hub' : 'Begin Your Journey'}
              </button>
            </div>

          <div className="space-y-32">
            <section>
              <div className="flex items-center justify-center mb-8">
                <Shield className="w-8 h-8 text-eucalyptus-500 opacity-60" strokeWidth={1.5} />
              </div>
              <h2 className="font-serif text-3xl md:text-5xl font-light text-forest-900 mb-6 text-center tracking-tight">
                The Nurse-Led Difference
              </h2>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto mb-16"></div>

              <div className="max-w-3xl mx-auto bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                <p className="text-xl md:text-2xl text-forest-800 leading-relaxed mb-8 font-light">
                  Clinical safety meets soul-centred integration.
                </p>
                <p className="text-lg md:text-xl text-mist-700 leading-relaxed mb-8">
                  With 15+ years of frontline mental health experience, we provide a regulated, professional container that traditional coaching cannot match.
                </p>
                <p className="text-lg text-mist-700 leading-relaxed">
                  Our facilitators understand trauma, nervous system activation, and emotional complexity from years of clinical practice. This isn't just coaching—it's integration support grounded in evidence, held with care, and designed to honour your unique journey.
                </p>
              </div>
            </section>

            <section>
              <div className="flex items-center justify-center mb-8">
                <Sparkles className="w-8 h-8 text-eucalyptus-500 opacity-60" strokeWidth={1.5} />
              </div>
              <h2 className="font-serif text-3xl md:text-5xl font-light text-forest-900 mb-6 text-center tracking-tight">
                Why MindAtlas Exists
              </h2>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto mb-16"></div>

              <div className="max-w-3xl mx-auto bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                <p className="text-lg md:text-xl text-mist-700 leading-relaxed mb-8">
                  Psychedelic experiences can open profound insight — but they can also bring up difficult feelings or sensations that may need care and support.
                </p>
                <p className="text-lg md:text-xl text-mist-700 leading-relaxed mb-8">MindAtlas offers a grounded, compassionate approach that blends:</p>
                <ul className="space-y-4 pl-2">
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-3 mt-1.5 flex-shrink-0">●</span>
                    <span>Trauma-informed principles</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-3 mt-1.5 flex-shrink-0">●</span>
                    <span>Somatic practices</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-3 mt-1.5 flex-shrink-0">●</span>
                    <span>ACT-based reflection</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-3 mt-1.5 flex-shrink-0">●</span>
                    <span>Nervous system regulation</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-3 mt-1.5 flex-shrink-0">●</span>
                    <span>Community connection</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-3 mt-1.5 flex-shrink-0">●</span>
                    <span>Person-centred support</span>
                  </li>
                </ul>
                <p className="text-lg md:text-xl text-forest-800 pt-8 font-light">
                  Everything here is designed to help you feel safe, supported, and empowered.
                </p>
              </div>
            </section>

            <section>
              <div className="flex items-center justify-center mb-8">
                <Compass className="w-8 h-8 text-eucalyptus-500 opacity-60" strokeWidth={1.5} />
              </div>
              <h2 className="font-serif text-3xl md:text-5xl font-light text-forest-900 mb-6 text-center tracking-tight">
                What You'll Find Here
              </h2>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto mb-16"></div>

              <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-sm border border-sand-200/50 hover:shadow-md transition-shadow duration-300">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-eucalyptus-100 flex items-center justify-center mr-4">
                      <BookOpen className="w-6 h-6 text-eucalyptus-600" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-serif text-2xl font-medium text-forest-900">
                      Preparation Tools
                    </h3>
                  </div>
                  <p className="text-base md:text-lg text-mist-700 leading-relaxed">
                    Gentle, structured guidance to help you set intentions, understand your inner landscape, and prepare your body, mind and space.
                  </p>
                </div>

                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-sm border border-sand-200/50 hover:shadow-md transition-shadow duration-300">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mr-4">
                      <Heart className="w-6 h-6 text-amber-600" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-serif text-2xl font-medium text-forest-900">
                      Integration Support
                    </h3>
                  </div>
                  <p className="text-base md:text-lg text-mist-700 leading-relaxed">
                    Evidence-based prompts, somatic practices, emotional processing tools, and reflective exercises to help you make meaning of your experience.
                  </p>
                </div>

                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-sm border border-sand-200/50 hover:shadow-md transition-shadow duration-300">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-eucalyptus-100 flex items-center justify-center mr-4">
                      <Mountain className="w-6 h-6 text-eucalyptus-600" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-serif text-2xl font-medium text-forest-900">
                      Challenges & Self-Guided Journeys
                    </h3>
                  </div>
                  <p className="text-base md:text-lg text-mist-700 leading-relaxed">
                    Trauma-informed 7-day and 30-day challenges that build emotional resilience, grounding, and clarity. This help to take states to traits!
                  </p>
                </div>

                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-sm border border-sand-200/50 hover:shadow-md transition-shadow duration-300">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mr-4">
                      <Users className="w-6 h-6 text-amber-600" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-serif text-2xl font-medium text-forest-900">
                      Peer Circles
                    </h3>
                  </div>
                  <p className="text-base md:text-lg text-mist-700 leading-relaxed">
                    Warm, facilitated spaces to share, listen, and connect with others walking a similar path.
                  </p>
                </div>

                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-sm border border-sand-200/50 hover:shadow-md transition-shadow duration-300">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-eucalyptus-100 flex items-center justify-center mr-4">
                      <Calendar className="w-6 h-6 text-eucalyptus-600" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-serif text-2xl font-medium text-forest-900">
                      1:1 Integration Support
                    </h3>
                  </div>
                  <p className="text-base md:text-lg text-mist-700 leading-relaxed">
                    Person-centred, trauma-informed sessions with a mental health professional specialising in psychedelic integration who will hold space for you to explore your inner world.
                  </p>
                </div>

                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-sm border border-sand-200/50 hover:shadow-md transition-shadow duration-300">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mr-4">
                      <Download className="w-6 h-6 text-amber-600" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-serif text-2xl font-medium text-forest-900">
                      Downloadable Resources
                    </h3>
                  </div>
                  <p className="text-base md:text-lg text-mist-700 leading-relaxed">
                    Journals, prompts, somatic cards, intention setting sheets, and more.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center justify-center mb-8">
                <Shield className="w-8 h-8 text-eucalyptus-500 opacity-60" strokeWidth={1.5} />
              </div>
              <h2 className="font-serif text-3xl md:text-5xl font-light text-forest-900 mb-6 text-center tracking-tight">
                A Trauma-Informed Approach
              </h2>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto mb-16"></div>

              <div className="max-w-3xl mx-auto bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                <p className="text-lg md:text-xl text-mist-700 leading-relaxed mb-8">Everything on MindAtlas is built around:</p>
                <ul className="space-y-5 pl-2">
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-4 mt-1.5 flex-shrink-0">●</span>
                    <span><span className="font-medium text-forest-800">Choice</span> — you move at your pace</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-4 mt-1.5 flex-shrink-0">●</span>
                    <span><span className="font-medium text-forest-800">Safety</span> — grounding, containment, and nervous system awareness</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-4 mt-1.5 flex-shrink-0">●</span>
                    <span><span className="font-medium text-forest-800">Compassion</span> — no judgement, no pressure</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-4 mt-1.5 flex-shrink-0">●</span>
                    <span><span className="font-medium text-forest-800">Integration</span> — making meaning gently and sustainably</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-4 mt-1.5 flex-shrink-0">●</span>
                    <span><span className="font-medium text-forest-800">Accessibility</span> — support that's affordable and available anywhere in Australia</span>
                  </li>
                </ul>
                <p className="text-lg md:text-xl text-forest-800 pt-8 font-light">
                  This is not therapy. It's a supportive, evidence-informed space to help you navigate your inner world with care.
                </p>
              </div>
            </section>

            <section>
              <div className="flex items-center justify-center mb-8">
                <Heart className="w-8 h-8 text-eucalyptus-500 opacity-60" strokeWidth={1.5} />
              </div>
              <h2 className="font-serif text-3xl md:text-5xl font-light text-forest-900 mb-6 text-center tracking-tight">
                Who This Is For
              </h2>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto mb-16"></div>

              <div className="max-w-3xl mx-auto bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                <p className="text-lg md:text-xl text-mist-700 leading-relaxed mb-8">MindAtlas is for people who want:</p>
                <ul className="space-y-4 pl-2">
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-3 mt-1.5 flex-shrink-0">●</span>
                    <span>Support before or after an altered states experience</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-3 mt-1.5 flex-shrink-0">●</span>
                    <span>Grounding tools and emotional regulation</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-3 mt-1.5 flex-shrink-0">●</span>
                    <span>A safe place to explore insights</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-3 mt-1.5 flex-shrink-0">●</span>
                    <span>Community connection</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-3 mt-1.5 flex-shrink-0">●</span>
                    <span>Structured integration guidance</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-3 mt-1.5 flex-shrink-0">●</span>
                    <span>Trauma-informed support</span>
                  </li>
                  <li className="flex items-start text-lg text-mist-700">
                    <span className="text-eucalyptus-500 mr-3 mt-1.5 flex-shrink-0">●</span>
                    <span>A gentle, non-clinical approach</span>
                  </li>
                </ul>
                <p className="text-lg md:text-xl text-forest-800 pt-8 font-light">
                  If you're seeking a space that honours your autonomy, your pace, and your lived experience — you're home.
                </p>
              </div>
            </section>

            <section className="text-center py-12">
              <div className="bg-gradient-to-br from-eucalyptus-50 to-sand-50 rounded-3xl p-10 md:p-14 max-w-3xl mx-auto shadow-sm border border-eucalyptus-100">
                <p className="text-lg md:text-xl text-mist-700 leading-relaxed mb-8">
                  Want ongoing support? Explore the MindAtlas Membership.
                </p>
                <button
                  onClick={() => onNavigate('pricing')}
                  className="bg-eucalyptus-600 text-white px-10 py-4 rounded-full text-lg hover:bg-eucalyptus-700 transition-all duration-300 shadow-lg hover:shadow-xl font-medium transform hover:scale-105"
                >
                  Explore Membership
                </button>
              </div>
            </section>

            <section className="text-center pt-16">
              <div className="h-px w-24 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto mb-12"></div>

              <h2 className="font-serif text-3xl md:text-5xl font-light text-forest-900 mb-10 tracking-tight">
                Begin Your Journey
              </h2>

              <div className="max-w-3xl mx-auto space-y-6 text-lg md:text-xl text-mist-700 leading-relaxed mb-12">
                <p>
                  You don't need to have everything figured out. You don't need to know what comes next. You just need a place to land — gently, safely, and with support.
                </p>
                <p className="text-forest-800 font-light">
                  MindAtlas is here to walk with you.
                </p>
                <p className="text-2xl text-forest-900 pt-4 font-light">
                  Meet yourself where you are at. Grow at your pace. Integrate with care.
                </p>
              </div>

              <button
                onClick={handleGetStarted}
                className="bg-amber-600 text-white px-10 py-4 rounded-full text-lg hover:bg-amber-700 transition-all duration-300 shadow-lg hover:shadow-xl font-medium transform hover:scale-105"
              >
                {user ? 'Go to Integration Hub' : 'Begin Your Journey'}
              </button>
            </section>
          </div>
        </div>

        <div className="relative z-10 mt-16 py-6 bg-sand-100/80 backdrop-blur-sm border-t border-sand-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-sm md:text-base text-mist-700 leading-relaxed italic font-serif">
              MindAtlas supports integration for experiences held within legal clinical or ceremonial frameworks. We do not facilitate access to controlled substances.
            </p>
          </div>
        </div>
        </div>
      </div>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode="register"
        onSuccess={handleAuthSuccess}
      />
    </>
  );
}
