import { Heart, Target, Users, Calendar, Lightbulb, BookOpen, FileText, Wind, Shield, BookMarked, Sparkles, User } from 'lucide-react';
import { BackButton } from '../components/BackButton';

interface AboutPageProps {
  onNavigate: (page: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute top-20 left-10 w-72 h-72 bg-eucalyptus-400 rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-sand-300 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-1/2 w-80 h-80 bg-amber-300 rounded-full blur-3xl"></div>
      </div>

      <div className="relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <BackButton onNavigate={onNavigate} />
          <div className="text-center mb-20">
            <div className="inline-flex items-center justify-center mb-8">
              <Heart className="w-12 h-12 text-eucalyptus-600" strokeWidth={1.5} />
            </div>
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-light text-forest-900 mb-10 leading-tight tracking-tight">
              About Us
            </h1>
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto mb-10"></div>
            <p className="text-xl text-mist-700 max-w-3xl mx-auto leading-relaxed">
              MindAtlas is a gentle, professional space designed to support people before and after psychedelic experiences. We offer education, structure, and community for those seeking to prepare, integrate, and grow with intention.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 shadow-sm border border-sand-200/50">
              <div className="flex items-center mb-6">
                <div className="bg-eucalyptus-100 w-14 h-14 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Target className="text-eucalyptus-700" size={28} strokeWidth={1.5} />
                </div>
                <h2 className="font-serif text-2xl font-medium text-forest-900">Our Mission</h2>
              </div>
              <p className="text-mist-700 text-lg leading-relaxed">
                To bridge the space between psychedelic experiences and meaningful, lasting personal growth.
              </p>
              <p className="text-mist-700 text-lg leading-relaxed mt-4">
                We do this through evidence‑based education, compassionate support, and grounded integration practices that honour each person's pace, history, and inner wisdom.
              </p>
            </div>

            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 shadow-sm border border-sand-200/50">
              <div className="flex items-center mb-6">
                <div className="bg-amber-100 w-14 h-14 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Sparkles className="text-amber-700" size={28} strokeWidth={1.5} />
                </div>
                <h2 className="font-serif text-2xl font-medium text-forest-900">Our Values</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-forest-900 mb-1">Safety</h3>
                  <p className="text-mist-700 leading-relaxed">
                    We prioritise emotional, psychological, and relational safety in everything we create.
                  </p>
                </div>
                <div>
                  <h3 className="font-medium text-forest-900 mb-1">Evidence‑Informed Practice</h3>
                  <p className="text-mist-700 leading-relaxed">
                    Our resources draw from current research in psychedelic science, trauma‑informed care, and integrative wellbeing.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-eucalyptus-50/80 to-sand-50/80 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-eucalyptus-200/50 mb-16">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <div className="flex items-start mb-4">
                  <Shield className="text-eucalyptus-600 mr-3 mt-1 flex-shrink-0" size={24} strokeWidth={1.5} />
                  <div>
                    <h3 className="font-medium text-forest-900 text-lg mb-2">Respect for the Experience</h3>
                    <p className="text-mist-700 leading-relaxed">
                      We honour the depth and complexity of psychedelic and altered‑state experiences without sensationalising or minimising them.
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <div className="flex items-start mb-4">
                  <User className="text-eucalyptus-600 mr-3 mt-1 flex-shrink-0" size={24} strokeWidth={1.5} />
                  <div>
                    <h3 className="font-medium text-forest-900 text-lg mb-2">Professionalism with Humanity</h3>
                    <p className="text-mist-700 leading-relaxed">
                      Clear boundaries, warm guidance, and a person‑centred approach shape the heart of our work.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-16">
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-forest-900 mb-12 text-center">What You'll Find Here</h2>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-sand-200/50 hover:shadow-md transition-all">
                <div className="flex items-start gap-4">
                  <div className="bg-eucalyptus-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Users className="text-eucalyptus-700" size={24} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-medium text-forest-900 mb-2">Peer Support Groups</h3>
                    <p className="text-mist-700 leading-relaxed">
                      Spaces to connect, share, and learn alongside others navigating similar inner landscapes.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-sand-200/50 hover:shadow-md transition-all">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Calendar className="text-blue-700" size={24} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-medium text-forest-900 mb-2">1:1 Integration Sessions</h3>
                    <p className="text-mist-700 leading-relaxed">
                      Personalised support for those seeking deeper reflection, structure, and guidance throughout their integration journey.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-sand-200/50 hover:shadow-md transition-all">
                <div className="flex items-start gap-4">
                  <div className="bg-amber-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Lightbulb className="text-amber-700" size={24} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-medium text-forest-900 mb-2">Integration Challenges</h3>
                    <p className="text-mist-700 leading-relaxed">
                      Gentle, practical micro‑tasks designed to help you turn insight into action and build new patterns in daily life.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-sand-200/50 hover:shadow-md transition-all">
                <div className="flex items-start gap-4">
                  <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <BookOpen className="text-green-700" size={24} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-medium text-forest-900 mb-2">Education on Psychedelic Therapy & Integration</h3>
                    <p className="text-mist-700 leading-relaxed">
                      Accessible, grounded information to help you understand preparation, integration, emotional regulation, mindset, and holistic wellbeing.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-sand-200/50 hover:shadow-md transition-all">
                <div className="flex items-start gap-4">
                  <div className="bg-teal-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Lightbulb className="text-teal-700" size={24} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-medium text-forest-900 mb-2">Integration Prompts</h3>
                    <p className="text-mist-700 leading-relaxed">
                      Thought‑provoking questions to help you explore meaning, themes, and personal growth after psychedelic experiences.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-sand-200/50 hover:shadow-md transition-all">
                <div className="flex items-start gap-4">
                  <div className="bg-rose-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <FileText className="text-rose-700" size={24} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-medium text-forest-900 mb-2">Journaling Prompts</h3>
                    <p className="text-mist-700 leading-relaxed">
                      Guided reflections to deepen self‑awareness and support long‑term transformation.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-sand-200/50 hover:shadow-md transition-all md:col-span-2">
                <div className="flex items-start gap-4">
                  <div className="bg-cyan-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Wind className="text-cyan-700" size={24} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-medium text-forest-900 mb-2">Meditation & Breathwork Guidance</h3>
                    <p className="text-mist-700 leading-relaxed">
                      Simple, grounding practices to support emotional processing and nervous system regulation.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-16">
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-forest-900 mb-12 text-center">What We Offer</h2>

            <div className="space-y-8">
              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50">
                <h3 className="font-serif text-2xl font-medium text-forest-900 mb-6 flex items-center gap-3">
                  <div className="bg-eucalyptus-100 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="text-eucalyptus-700" size={20} strokeWidth={1.5} />
                  </div>
                  For Clients
                </h3>
                <ul className="space-y-3 text-mist-700 text-lg leading-relaxed">
                  <li className="flex items-start gap-3">
                    <span className="text-eucalyptus-600 mt-1.5 flex-shrink-0">•</span>
                    <span>Gentle guidance to help you prepare for, navigate, and integrate psychedelic experiences at your own pace</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-eucalyptus-600 mt-1.5 flex-shrink-0">•</span>
                    <span>Private tools for reflection, emotional tracking, and meaning-making after sessions</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-eucalyptus-600 mt-1.5 flex-shrink-0">•</span>
                    <span>Clear explanations of processes, safety considerations, and what to expect in therapeutic settings</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-eucalyptus-600 mt-1.5 flex-shrink-0">•</span>
                    <span>A grounded space that reduces overwhelm and supports nervous-system regulation</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-eucalyptus-600 mt-1.5 flex-shrink-0">•</span>
                    <span>Access to resources that honour your autonomy, lived experience, and personal healing goals</span>
                  </li>
                </ul>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50">
                <h3 className="font-serif text-2xl font-medium text-forest-900 mb-6 flex items-center gap-3">
                  <div className="bg-blue-100 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Users className="text-blue-700" size={20} strokeWidth={1.5} />
                  </div>
                  For Facilitators
                </h3>
                <ul className="space-y-3 text-mist-700 text-lg leading-relaxed">
                  <li className="flex items-start gap-3">
                    <span className="text-blue-600 mt-1.5 flex-shrink-0">•</span>
                    <span>A structured workspace to organise sessions, track client needs, and document integration notes</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-blue-600 mt-1.5 flex-shrink-0">•</span>
                    <span>Trauma-informed prompts and tools that support attuned, ethical facilitation</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-blue-600 mt-1.5 flex-shrink-0">•</span>
                    <span>Clear visibility of upcoming sessions, client progress, and safety considerations</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-blue-600 mt-1.5 flex-shrink-0">•</span>
                    <span>Resources that reduce cognitive load and help you stay present and grounded in your practice</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-blue-600 mt-1.5 flex-shrink-0">•</span>
                    <span>A supportive environment that strengthens communication and continuity of care</span>
                  </li>
                </ul>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50">
                <h3 className="font-serif text-2xl font-medium text-forest-900 mb-6 flex items-center gap-3">
                  <div className="bg-amber-100 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Shield className="text-amber-700" size={20} strokeWidth={1.5} />
                  </div>
                  For Clinics
                </h3>
                <ul className="space-y-3 text-mist-700 text-lg leading-relaxed">
                  <li className="flex items-start gap-3">
                    <span className="text-amber-600 mt-1.5 flex-shrink-0">•</span>
                    <span>Streamlined onboarding, consent, and risk-flagging workflows that support safe, consistent care</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-amber-600 mt-1.5 flex-shrink-0">•</span>
                    <span>Centralised dashboards for managing clients, facilitators, and session schedules</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-amber-600 mt-1.5 flex-shrink-0">•</span>
                    <span>Tools that help maintain compliance, documentation, and ethical standards</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-amber-600 mt-1.5 flex-shrink-0">•</span>
                    <span>A unified system that reduces administrative burden and improves team coordination</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-amber-600 mt-1.5 flex-shrink-0">•</span>
                    <span>Evidence-based resources that support trauma-informed, person-centred service delivery</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-50/80 to-sand-50/80 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-amber-200/50 mb-16">
            <div className="flex items-start gap-4 mb-4">
              <div className="bg-amber-100 w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0">
                <Heart className="text-amber-700" size={28} strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-medium text-forest-900 mb-4">A Supportive Companion — Not a Replacement for Care</h3>
                <p className="text-mist-700 text-lg leading-relaxed mb-4">
                  MindAtlas is not a medical or therapeutic service.
                </p>
                <p className="text-mist-700 text-lg leading-relaxed">
                  It exists as a complementary resource — a place to learn, reflect, and grow with clarity, safety, and community.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-12 md:p-16 shadow-sm border border-sand-200/50 text-center mb-16">
            <h3 className="font-serif text-3xl font-medium text-forest-900 mb-8">Begin Your Journey</h3>
            <div className="space-y-3 text-xl text-mist-700 mb-8">
              <p>Move at your own pace.</p>
              <p>Take what resonates.</p>
              <p>Grow into the version of yourself you're becoming.</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-eucalyptus-50/80 to-sand-50/80 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-eucalyptus-200/50 text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-eucalyptus-100 w-16 h-16 rounded-full flex items-center justify-center">
                <BookMarked className="text-eucalyptus-700" size={32} strokeWidth={1.5} />
              </div>
            </div>
            <h3 className="font-serif text-3xl font-medium text-forest-900 mb-6">Our Commitment</h3>
            <p className="text-mist-700 text-lg leading-relaxed mb-4">
              We're here to empower individuals through education, connection, and reflective practice.
            </p>
            <p className="text-mist-700 text-lg leading-relaxed">
              Every resource is designed to support you in integrating your experiences with care, curiosity, and compassion.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
