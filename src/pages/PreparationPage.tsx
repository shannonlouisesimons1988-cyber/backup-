import { useState } from 'react';
import { Compass, ChevronDown, Shield } from 'lucide-react';
import { BackButton } from '../components/BackButton';

interface PreparationPageProps {
  onNavigate: (page: string) => void;
}

export function PreparationPage({ onNavigate }: PreparationPageProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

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
              <Compass className="w-12 h-12 text-eucalyptus-600" strokeWidth={1.5} />
            </div>
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-light text-forest-900 mb-10 leading-tight tracking-tight">
              Understanding Intention Setting in Psychedelic Therapy
            </h1>
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto"></div>
          </div>

        <div className="space-y-16">
          <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
            <p className="text-lg md:text-xl text-mist-700 leading-relaxed">
              Intention setting is often described as the compass of a psychedelic journey — a quiet, steady guide that helps orient the mind and heart before stepping into unfamiliar inner territory. While it doesn't control the experience, it offers direction, clarity, and a sense of purpose. In psychedelic therapy, intention setting plays a meaningful role in shaping how individuals prepare, engage, and ultimately integrate what unfolds.
            </p>
          </div>

          <button
            onClick={() => onNavigate('session-vault')}
            className="w-full bg-gradient-to-r from-teal-50 to-eucalyptus-50 border-2 border-teal-200 rounded-2xl p-8 hover:shadow-lg transition-all duration-200 group"
          >
            <div className="flex items-start gap-6">
              <div className="bg-teal-100 rounded-full w-16 h-16 flex items-center justify-center flex-shrink-0 group-hover:bg-teal-200 transition-colors">
                <Shield className="text-teal-700" size={28} />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-serif text-2xl font-semibold text-forest-900 mb-2 group-hover:text-teal-800 transition-colors">
                  Session Vault: Quick Prep Guide
                </h3>
                <p className="text-lg text-mist-700 leading-relaxed mb-2">
                  Your private preparation checklist and memory box. Everything you need to prepare for your session — from tech setup to comfort items.
                </p>
                <p className="text-sm text-teal-700 font-medium">
                  Secure • Private • Auto-clears after 7 days
                </p>
              </div>
            </div>
          </button>

          <div className="space-y-3">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md">
              <button
                onClick={() => toggleAccordion(0)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:ring-inset rounded-2xl"
                aria-expanded={openIndex === 0}
              >
                <span className="text-lg font-semibold text-slate-800 pr-4">
                  How Psychedelics Affect the Brain
                </span>
                <ChevronDown
                  className={`flex-shrink-0 text-eucalyptus-600 transition-transform duration-200 ${
                    openIndex === 0 ? 'rotate-180' : ''
                  }`}
                  size={24}
                />
              </button>

              <div
                className={`transition-all duration-300 ease-in-out ${
                  openIndex === 0 ? 'max-h-[60vh] opacity-100' : 'max-h-0 opacity-0'
                }`}
                style={{ overflowY: openIndex === 0 ? 'auto' : 'hidden', WebkitOverflowScrolling: 'touch' }}
              >
                <div className="px-6 pb-5 pt-2">
                  <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                    <p className="text-lg text-mist-700 leading-relaxed mb-6">
                      Psychedelic compounds interact with serotonin receptors in the brain, particularly the 5-HT2A receptor, which plays a crucial role in cognition, perception, and mood regulation. This interaction leads to increased neural connectivity and communication between brain regions that don't typically interact as strongly.
                    </p>
                    <p className="text-lg text-mist-700 leading-relaxed mb-6">
                      Research shows that psychedelics temporarily reduce activity in the default mode network (DMN) — the brain network associated with self-referential thinking and the ego. This reduction can lead to experiences of ego dissolution, where the boundaries between self and environment feel less rigid.
                    </p>
                    <p className="text-lg text-mist-700 leading-relaxed mb-6">
                      The increased neural plasticity created by psychedelics opens windows for new patterns of thinking and feeling to emerge. This neuroplasticity can persist for days or weeks after the experience, making integration work particularly powerful during this period.
                    </p>
                    <p className="text-lg text-mist-700 leading-relaxed">
                      Understanding these mechanisms helps contextualize your experience — the insights, emotions, and perceptions that arose were facilitated by real changes in brain function. Integration helps translate these temporary neurological shifts into lasting psychological and behavioral changes.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md">
              <button
                onClick={() => toggleAccordion(1)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:ring-inset rounded-2xl"
                aria-expanded={openIndex === 1}
              >
                <span className="text-lg font-semibold text-slate-800 pr-4">
                  Why Intention Setting Matters
                </span>
                <ChevronDown
                  className={`flex-shrink-0 text-eucalyptus-600 transition-transform duration-200 ${
                    openIndex === 1 ? 'rotate-180' : ''
                  }`}
                  size={24}
                />
              </button>

              <div
                className={`transition-all duration-300 ease-in-out ${
                  openIndex === 1 ? 'max-h-[60vh] opacity-100' : 'max-h-0 opacity-0'
                }`}
                style={{ overflowY: openIndex === 1 ? 'auto' : 'hidden', WebkitOverflowScrolling: 'touch' }}
              >
                <div className="px-6 pb-5 pt-2">
                  <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                    <p className="text-lg md:text-xl text-mist-700 leading-relaxed mb-6">
                      Psychedelic experiences can be expansive, emotional, or unpredictable. Without an anchor, it's easy to feel swept up in the intensity of the moment. An intention provides a gentle point of focus — something to return to when the experience feels overwhelming or when insights begin to surface.
                    </p>
                    <p className="text-lg md:text-xl text-mist-700 leading-relaxed mb-8">
                      Intention setting is not about forcing a specific outcome. It's about creating a framework that supports openness, curiosity and self-reflection. A well-held intention can:
                    </p>
                    <div className="space-y-5">
                      <div className="flex items-start">
                        <span className="text-eucalyptus-500 mr-4 mt-1.5 flex-shrink-0">●</span>
                        <div>
                          <span className="font-medium text-forest-800 text-lg">Clarify what feels important right now</span>
                          <p className="text-mist-600 mt-1 leading-relaxed">Whether it's healing, understanding, or simply being present.</p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <span className="text-eucalyptus-500 mr-4 mt-1.5 flex-shrink-0">●</span>
                        <div>
                          <span className="font-medium text-forest-800 text-lg">Support emotional safety</span>
                          <p className="text-mist-600 mt-1 leading-relaxed">By grounding the experience in personal meaning and self-awareness.</p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <span className="text-eucalyptus-500 mr-4 mt-1.5 flex-shrink-0">●</span>
                        <div>
                          <span className="font-medium text-forest-800 text-lg">Guide the integration process</span>
                          <p className="text-mist-600 mt-1 leading-relaxed">Helping individuals recognise how insights relate to their values, challenges or hopes.</p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <span className="text-eucalyptus-500 mr-4 mt-1.5 flex-shrink-0">●</span>
                        <div>
                          <span className="font-medium text-forest-800 text-lg">Encourage agency</span>
                          <p className="text-mist-600 mt-1 leading-relaxed">Reminding people that they are active participants in their own growth.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md">
              <button
                onClick={() => toggleAccordion(2)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:ring-inset rounded-2xl"
                aria-expanded={openIndex === 2}
              >
                <span className="text-lg font-semibold text-slate-800 pr-4">
                  Different Ways to Approach Intention Setting
                </span>
                <ChevronDown
                  className={`flex-shrink-0 text-eucalyptus-600 transition-transform duration-200 ${
                    openIndex === 2 ? 'rotate-180' : ''
                  }`}
                  size={24}
                />
              </button>

              <div
                className={`transition-all duration-300 ease-in-out ${
                  openIndex === 2 ? 'max-h-[60vh] opacity-100' : 'max-h-0 opacity-0'
                }`}
                style={{ overflowY: openIndex === 2 ? 'auto' : 'hidden', WebkitOverflowScrolling: 'touch' }}
              >
                <div className="px-6 pb-5 pt-2">
                  <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                    <p className="text-lg md:text-xl text-mist-700 leading-relaxed mb-8">
                      There is no single "right" way to set an intention. The process can be simple or reflective, structured or intuitive. What matters most is that it feels authentic and aligned with where someone is in their life.
                    </p>
                    <p className="text-lg text-forest-800 font-medium mb-8">
                      Here are several approaches people often find helpful:
                    </p>

                    <div className="space-y-8">
                      <div className="border-l-4 border-eucalyptus-400 pl-6">
                        <h3 className="text-xl font-medium text-forest-900 mb-3">1. The Reflective Approach</h3>
                        <p className="text-mist-700 leading-relaxed">
                          Taking time to explore what feels unresolved, curious, or meaningful. Journaling, quiet contemplation, or talking with a trusted person can help clarify what's calling for attention.
                        </p>
                      </div>

                      <div className="border-l-4 border-eucalyptus-400 pl-6">
                        <h3 className="text-xl font-medium text-forest-900 mb-3">2. The Emotional Approach</h3>
                        <p className="text-mist-700 leading-relaxed mb-3">
                          Focusing on a feeling rather than a goal. For example:
                        </p>
                        <ul className="space-y-2 text-mist-600 italic ml-4">
                          <li>"I want to understand my sadness more gently."</li>
                          <li>"I want to cultivate compassion for myself."</li>
                        </ul>
                        <p className="text-mist-700 leading-relaxed mt-3">
                          This approach is especially helpful when words feel limited or when emotions are complex.
                        </p>
                      </div>

                      <div className="border-l-4 border-eucalyptus-400 pl-6">
                        <h3 className="text-xl font-medium text-forest-900 mb-3">3. The Open Ended Approach</h3>
                        <p className="text-mist-700 leading-relaxed mb-3">
                          Choosing a broad, spacious intention such as:
                        </p>
                        <ul className="space-y-2 text-mist-600 italic ml-4">
                          <li>"Show me what I need to see."</li>
                          <li>"Help me understand myself more deeply."</li>
                        </ul>
                        <p className="text-mist-700 leading-relaxed mt-3">
                          This invites curiosity without narrowing the experience.
                        </p>
                      </div>

                      <div className="border-l-4 border-eucalyptus-400 pl-6">
                        <h3 className="text-xl font-medium text-forest-900 mb-3">4. The Values Based Approach</h3>
                        <p className="text-mist-700 leading-relaxed mb-3">
                          Connecting the intention to personal values — authenticity, connection, courage, healing, creativity, or growth.
                        </p>
                        <p className="text-mist-700 leading-relaxed mb-2">For example:</p>
                        <p className="text-mist-600 italic ml-4">
                          "I want to live more in alignment with my values."
                        </p>
                      </div>

                      <div className="border-l-4 border-eucalyptus-400 pl-6">
                        <h3 className="text-xl font-medium text-forest-900 mb-3">5. The Somatic Approach</h3>
                        <p className="text-mist-700 leading-relaxed mb-3">
                          Listening to the body.
                        </p>
                        <p className="text-mist-700 leading-relaxed">
                          Noticing tension, ease, or instinctive pulls can reveal what wants attention. This can be supported by breathwork, meditation, or grounding exercises.
                        </p>
                      </div>

                      <div className="border-l-4 border-eucalyptus-400 pl-6">
                        <h3 className="text-xl font-medium text-forest-900 mb-3">6. The Practical Approach</h3>
                        <p className="text-mist-700 leading-relaxed">
                          Focusing on a specific area of life: relationships, boundaries, habits, self-care or emotional patterns. This can help translate insights into real-world change later on.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md">
              <button
                onClick={() => toggleAccordion(4)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:ring-inset rounded-2xl"
                aria-expanded={openIndex === 4}
              >
                <span className="text-lg font-semibold text-slate-800 pr-4">
                  Intention Setting as a Living Process
                </span>
                <ChevronDown
                  className={`flex-shrink-0 text-eucalyptus-600 transition-transform duration-200 ${
                    openIndex === 4 ? 'rotate-180' : ''
                  }`}
                  size={24}
                />
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  openIndex === 4 ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <div className="px-6 pb-5 pt-2">
                  <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                    <p className="text-lg text-mist-700 leading-relaxed mb-6">
                      Intentions are not rigid commitments. They can shift, soften, or evolve as someone moves through preparation, the experience itself, and integration afterward. Sometimes the most meaningful insights arise in unexpected places — and that's part of the process.
                    </p>
                    <p className="text-lg text-mist-700 leading-relaxed">
                      What matters is approaching intention setting with honesty, curiosity and self-compassion. It's less about crafting the perfect sentence and more about tuning into what feels true in the moment.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md">
              <button
                onClick={() => toggleAccordion(5)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:ring-inset rounded-2xl"
                aria-expanded={openIndex === 5}
              >
                <span className="text-lg font-semibold text-slate-800 pr-4">
                  A Gentle Guide, Not a Destination
                </span>
                <ChevronDown
                  className={`flex-shrink-0 text-eucalyptus-600 transition-transform duration-200 ${
                    openIndex === 5 ? 'rotate-180' : ''
                  }`}
                  size={24}
                />
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  openIndex === 5 ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <div className="px-6 pb-5 pt-2">
                  <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                    <p className="text-lg text-mist-700 leading-relaxed mb-6">
                      In psychedelic therapy, intention setting acts as a supportive guide — a way to honour the journey before it begins. It helps create a sense of safety, purpose, and openness, while leaving room for the experience to unfold naturally.
                    </p>
                    <p className="text-lg text-mist-700 leading-relaxed">
                      When paired with thoughtful integration, intentions become more than words. They become stepping stones toward deeper understanding, meaningful change, and a more connected relationship with oneself.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
        </div>
    </div>
  );
}
