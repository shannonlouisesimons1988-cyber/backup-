import { Compass, Sparkles, Target } from 'lucide-react';
import { BackButton } from '../components/BackButton';

interface GettingStartedPageProps {
  onNavigate: (page: string) => void;
}

export function GettingStartedPage({ onNavigate }: GettingStartedPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-sand-50/30">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-20">
          <h1 className="font-serif text-5xl md:text-6xl font-semibold text-forest-900 mb-8">
            Begin Your Journey
          </h1>
          <div className="max-w-2xl mx-auto space-y-5 text-lg md:text-xl text-mist-700 leading-relaxed">
            <p>
              MindAtlas is a trauma-informed, person-centred space designed to support you before and after psychedelic experiences — or anytime you're exploring your inner world.
            </p>
            <p>
              This page will guide you through the first steps so you can move at your own pace, with clarity and care.
            </p>
            <p className="text-forest-800 pt-2">
              There's no rush. Just follow what feels right.
            </p>
          </div>
        </div>

        <div className="space-y-20">
          <section>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-forest-900 mb-12">
              What We Are & What We Are Not
            </h2>

            <div className="space-y-16">
              <div>
                <h3 className="font-serif text-2xl md:text-3xl font-semibold text-forest-900 mb-8 flex items-center gap-3">
                  <span>🌿</span>
                  <span>What MindAtlas Is</span>
                </h3>

                <div className="space-y-8">
                  <div>
                    <p className="text-forest-800 font-medium text-lg mb-2">
                      A supportive space for integration
                    </p>
                    <p className="text-lg text-mist-700 leading-relaxed">
                      MindAtlas offers tools, reflections, and guided practices to help you make sense of your experiences and stay connected to what matters most to you.
                    </p>
                  </div>

                  <div>
                    <p className="text-forest-800 font-medium text-lg mb-2">
                      Evidence-based coaching
                    </p>
                    <p className="text-lg text-mist-700 leading-relaxed">
                      Our approach is grounded in behavioural science, somatic awareness, and trauma-informed principles. We support you in exploring meaning, building emotional skills, and creating gentle, sustainable change.
                    </p>
                  </div>

                  <div>
                    <p className="text-forest-800 font-medium text-lg mb-2">
                      A companion for your inner work
                    </p>
                    <p className="text-lg text-mist-700 leading-relaxed mb-4">
                      MindAtlas provides:
                    </p>
                    <ul className="space-y-2 text-lg text-mist-700 pl-6">
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Integration tools</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Journalling prompts</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Somatic grounding</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Goal-setting</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Mood tracking</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Modality matching</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Pre-session checklists</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Messaging with trained facilitators</span>
                      </li>
                    </ul>
                    <p className="text-lg text-mist-700 leading-relaxed mt-4">
                      Everything is designed to help you reflect, regulate, and grow at your own pace.
                    </p>
                  </div>

                  <div>
                    <p className="text-forest-800 font-medium text-lg mb-2">
                      A non-judgemental, person-centred platform
                    </p>
                    <p className="text-lg text-mist-700 leading-relaxed">
                      You choose what feels right. You set the pace. We simply offer structure, support, and guidance.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-2xl md:text-3xl font-semibold text-forest-900 mb-8 flex items-center gap-3">
                  <span>🌱</span>
                  <span>What MindAtlas Is Not</span>
                </h3>

                <div className="space-y-8">
                  <div>
                    <p className="text-forest-800 font-medium text-lg mb-2">
                      Not medical advice
                    </p>
                    <p className="text-lg text-mist-700 leading-relaxed mb-4">
                      MindAtlas does NOT provide:
                    </p>
                    <ul className="space-y-2 text-lg text-mist-700 pl-6 mb-4">
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Medical assessment</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Diagnosis</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Treatment plans</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Medication advice</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Dosing guidance</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Clinical risk management</span>
                      </li>
                    </ul>
                    <p className="text-lg text-mist-700 leading-relaxed">
                      Nothing on this platform should be used as a substitute for professional medical care.
                    </p>
                  </div>

                  <div>
                    <p className="text-forest-800 font-medium text-lg mb-2">
                      Not therapy or a replacement for therapy
                    </p>
                    <p className="text-lg text-mist-700 leading-relaxed mb-4">
                      MindAtlas is NOT:
                    </p>
                    <ul className="space-y-2 text-lg text-mist-700 pl-6 mb-4">
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Psychotherapy</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Counselling</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Mental health treatment</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Crisis intervention</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">A substitute for a qualified mental health professional</span>
                      </li>
                    </ul>
                    <p className="text-lg text-mist-700 leading-relaxed">
                      Our facilitators offer coaching, not clinical services.
                    </p>
                  </div>

                  <div>
                    <p className="text-forest-800 font-medium text-lg mb-2">
                      Not a psychedelic service
                    </p>
                    <p className="text-lg text-mist-700 leading-relaxed mb-4">
                      MindAtlas does NOT:
                    </p>
                    <ul className="space-y-2 text-lg text-mist-700 pl-6 mb-4">
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Provide substances</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Give dosing instructions</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Offer guidance on sourcing, preparing, or using psychedelics</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Encourage or facilitate illegal activity</span>
                      </li>
                    </ul>
                    <p className="text-lg text-mist-700 leading-relaxed">
                      We support integration only — the meaning-making and emotional processing that happens before and after experiences.
                    </p>
                  </div>

                  <div>
                    <p className="text-forest-800 font-medium text-lg mb-2">
                      Not a crisis service
                    </p>
                    <p className="text-lg text-mist-700 leading-relaxed mb-4">
                      MindAtlas cannot respond to:
                    </p>
                    <ul className="space-y-2 text-lg text-mist-700 pl-6 mb-4">
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Emergencies</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Safety concerns</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Acute distress</span>
                      </li>
                      <li className="relative">
                        <span className="absolute left-0 top-2.5">•</span>
                        <span className="pl-4">Immediate risk situations</span>
                      </li>
                    </ul>
                    <p className="text-lg text-mist-700 leading-relaxed">
                      If you are in danger or need urgent support, please contact local emergency services or crisis lines.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-forest-900 mb-8">
              Step 1 — Understand What Integration Really Means
            </h2>
            <div className="space-y-5 text-lg text-mist-700 leading-relaxed">
              <p>
                Psychedelic experiences can reveal powerful insights — but turning those insights into real-world change takes time, support, and gentle daily practice.
              </p>
              <p className="text-forest-800">
                Integration isn't a single moment. It's a process of weaving what you've learned into how you live.
              </p>
              <p>
                MindAtlas gives you the tools, structure, and support to do that safely and sustainably.
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-forest-900 mb-8">
              Step 2 — Choose Your Path
            </h2>
            <p className="text-lg text-mist-700 leading-relaxed mb-12">
              There are three main ways to begin:
            </p>

            <div className="space-y-12">
              <button
                onClick={() => onNavigate('preparation')}
                className="block w-full text-left group"
              >
                <div className="flex items-start gap-6">
                  <div className="bg-eucalyptus-100 rounded-full w-14 h-14 flex items-center justify-center flex-shrink-0 group-hover:bg-eucalyptus-200 transition-colors">
                    <Compass className="text-eucalyptus-800" size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-3 group-hover:text-eucalyptus-800 transition-colors">
                      1. Preparation
                    </h3>
                    <p className="text-lg text-mist-700 leading-relaxed">
                      If you're getting ready for a psychedelic experience, start here. You'll find intention setting, emotional readiness tools, grounding practices, and safety considerations.
                    </p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => onNavigate('integration')}
                className="block w-full text-left group"
              >
                <div className="flex items-start gap-6">
                  <div className="bg-clay-100 rounded-full w-14 h-14 flex items-center justify-center flex-shrink-0 group-hover:bg-clay-200 transition-colors">
                    <Sparkles className="text-clay-800" size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-3 group-hover:text-clay-800 transition-colors">
                      2. Integration
                    </h3>
                    <p className="text-lg text-mist-700 leading-relaxed">
                      If you've already had an experience, begin with the integration modules. They'll help you process emotions, make meaning, and move forward gently.
                    </p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => onNavigate('challenges')}
                className="block w-full text-left group"
              >
                <div className="flex items-start gap-6">
                  <div className="bg-amber-100 rounded-full w-14 h-14 flex items-center justify-center flex-shrink-0 group-hover:bg-amber-200 transition-colors">
                    <Target className="text-amber-800" size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-3 group-hover:text-amber-800 transition-colors">
                      3. Challenges
                    </h3>
                    <p className="text-lg text-mist-700 leading-relaxed">
                      If you want to turn insight into action, explore the trauma-informed challenges. They use a 1% a day approach to help you create real change through small, sustainable steps.
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-forest-900 mb-8">
              Step 3 — Explore the Tools
            </h2>
            <p className="text-lg text-mist-700 leading-relaxed mb-8">
              Inside MindAtlas, you'll find:
            </p>
            <ul className="space-y-3 text-lg text-mist-700 mb-8">
              <li className="pl-6 relative">
                <span className="absolute left-0 top-2.5">•</span>
                Somatic exercises
              </li>
              <li className="pl-6 relative">
                <span className="absolute left-0 top-2.5">•</span>
                Grounding practices
              </li>
              <li className="pl-6 relative">
                <span className="absolute left-0 top-2.5">•</span>
                ACT-based reflections
              </li>
              <li className="pl-6 relative">
                <span className="absolute left-0 top-2.5">•</span>
                Emotional processing prompts
              </li>
              <li className="pl-6 relative">
                <span className="absolute left-0 top-2.5">•</span>
                Intention setting guides
              </li>
              <li className="pl-6 relative">
                <span className="absolute left-0 top-2.5">•</span>
                Integration frameworks
              </li>
              <li className="pl-6 relative">
                <span className="absolute left-0 top-2.5">•</span>
                Downloadable resources
              </li>
              <li className="pl-6 relative">
                <span className="absolute left-0 top-2.5">•</span>
                Peer circles
              </li>
              <li className="pl-6 relative">
                <span className="absolute left-0 top-2.5">•</span>
                1:1 support
              </li>
            </ul>
            <p className="text-lg text-mist-700 leading-relaxed">
              You don't need to use everything. Just choose what feels supportive today.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-forest-900 mb-8">
              Step 4 — Connect (If You Want To)
            </h2>
            <div className="space-y-5 text-lg text-mist-700 leading-relaxed">
              <p>
                Some people prefer to explore privately. Others feel supported by gentle connection.
              </p>
              <p>
                If connection feels right for you, you can join:
              </p>
              <p className="text-forest-800 pl-6 relative">
                <span className="absolute left-0 top-2.5">•</span>
                <span className="font-medium">Peer circles</span> — warm, facilitated spaces to share, listen, and reflect
              </p>
              <p>
                There are no community discussions or integration conversation threads, so you can engage only when it feels safe and contained.
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-forest-900 mb-8">
              Step 5 — Explore Support Options
            </h2>
            <div className="space-y-6 text-lg text-mist-700 leading-relaxed">
              <p>
                You can access MindAtlas in whatever way feels right:
              </p>

              <div className="space-y-4 pl-6">
                <div>
                  <p className="text-forest-900 font-medium mb-1">Membership options</p>
                  <p>From self-guided support to deep integration containers.</p>
                </div>
                <div>
                  <p className="text-forest-900 font-medium mb-1">Stand-alone 1:1 sessions</p>
                  <p>A single 60-minute session for grounding, clarity, and support.</p>
                </div>
                <div>
                  <p className="text-forest-900 font-medium mb-1">Stand-alone challenges</p>
                  <p>Trauma-informed micro-practices you can complete anytime.</p>
                </div>
              </div>

              <p>
                There's no pressure to commit. Just choose what aligns with your needs.
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-forest-900 mb-8">
              Step 6 — Move at Your Own Pace
            </h2>
            <div className="space-y-5 text-lg text-mist-700 leading-relaxed">
              <p>
                There is no "right" way to use MindAtlas. No timeline. No expectations.
              </p>
              <p>You can:</p>
              <ul className="space-y-2 pl-6">
                <li className="relative">
                  <span className="absolute left-0 top-2.5">•</span>
                  <span className="pl-4">Explore slowly</span>
                </li>
                <li className="relative">
                  <span className="absolute left-0 top-2.5">•</span>
                  <span className="pl-4">Return anytime</span>
                </li>
                <li className="relative">
                  <span className="absolute left-0 top-2.5">•</span>
                  <span className="pl-4">Repeat modules</span>
                </li>
                <li className="relative">
                  <span className="absolute left-0 top-2.5">•</span>
                  <span className="pl-4">Pause when needed</span>
                </li>
                <li className="relative">
                  <span className="absolute left-0 top-2.5">•</span>
                  <span className="pl-4">Follow your intuition</span>
                </li>
              </ul>
              <p className="text-forest-800 pt-2">
                This space is here to support you — not rush you.
              </p>
            </div>
          </section>

          <section className="pt-12 pb-12 text-center">
            <h2 className="font-serif text-4xl md:text-5xl font-semibold text-forest-900 mb-8">
              You're Ready to Begin
            </h2>
            <div className="max-w-2xl mx-auto space-y-5 text-lg text-mist-700 leading-relaxed mb-12">
              <p>
                Wherever you are in your journey, you're welcome here. You're supported here. You're not alone here.
              </p>
              <p className="text-xl text-forest-800 pt-2">
                Start where you are. Grow at your pace. Integrate with care.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
