import { useState } from 'react';
import { ChevronDown, AlertTriangle } from 'lucide-react';
import { BackButton } from '../components/BackButton';

interface NavigationProps {
  onNavigate: (page: string) => void;
}

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'What actually is psychedelic therapy?',
    answer: 'It is not just taking a drug; it is a 3-phase clinical process: 1) Preparation (building trust), 2) Dosing (the experience), and 3) Integration (processing insights with a therapist).'
  },
  {
    question: 'Is it legal?',
    answer: 'Highly regulated. In Australia (as of 2023/2024), psilocybin and MDMA are legal only for specific conditions (TRD and PTSD) when prescribed by an \'Authorised Prescriber.\' In the US and EU, it varies by state/country, often remaining in clinical trial stages.'
  },
  {
    question: 'Can it \'cure\' depression or PTSD?',
    answer: 'Experts avoid the word \'cure.\' Instead, it is seen as a catalyst. It often provides \'durable remission,\' where symptoms significantly decrease for months or years after just 1–3 sessions.'
  },
  {
    question: 'What does it feel like?',
    answer: 'Experiences vary but often include perceptual shifts (colors/patterns), a sense of \'oneness\' or connection, and the ability to view traumatic memories from a detached, empathetic perspective.'
  },
  {
    question: 'Is it safe?',
    answer: 'In a clinical setting, it has a high safety profile. However, it is not safe for everyone—those with a personal or family history of psychosis or schizophrenia are typically excluded due to risk of triggering an episode.'
  },
  {
    question: 'What is \'Set and Setting\'?',
    answer: 'Set is your mindset (intentions/mood). Setting is the environment (comfort/music/safety). These are considered the two most important factors in determining if a \'trip\' is therapeutic or distressing.'
  },
  {
    question: 'Can I just do this at home?',
    answer: 'Not recommended. Clinical success relies on \'therapeutic alliance.\' Doing it alone (unsupervised) lacks the screening, safety monitoring, and integration needed to prevent challenging experiences or feeling emotionally unsettled.'
  },
  {
    question: 'How does it change the brain?',
    answer: 'It increases neuroplasticity. Research shows it \'rewires\' the brain by quieting the Default Mode Network (associated with the ego and repetitive negative thoughts) and allowing new neural connections to form.'
  },
  {
    question: 'Are these drugs addictive?',
    answer: 'No. Classic psychedelics like psilocybin and LSD are non-addictive and do not cause compulsive seeking. In fact, they are being studied specifically to treat addictions to alcohol and nicotine.'
  },
  {
    question: 'Does insurance cover it?',
    answer: 'Rarely. Because many of these treatments are still considered \'unapproved medicines\' or in trial phases, coverage is limited. Costs can be high due to the required presence of two therapists for 6–8 hours.'
  }
];

export function FAQPage({ onNavigate }: NavigationProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-stone-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <BackButton onNavigate={onNavigate} />

        <div className="mb-12">
          <h1 className="text-4xl font-sans font-bold text-slate-800 mb-4">
            Top 10 Psychedelic Therapy FAQs
          </h1>
          <p className="text-lg text-slate-600">
            Clear, evidence-based answers to your most common questions
          </p>
        </div>

        <div className="space-y-3 mb-16">
          {FAQ_ITEMS.map((item, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md"
            >
              <button
                onClick={() => toggleAccordion(index)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-inset rounded-2xl"
                aria-expanded={openIndex === index}
              >
                <span className="text-lg font-semibold text-slate-800 pr-4">
                  {item.question}
                </span>
                <ChevronDown
                  className={`flex-shrink-0 text-teal-600 transition-transform duration-200 ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}
                  size={24}
                />
              </button>

              <div
                className={`transition-all duration-300 ease-in-out ${
                  openIndex === index ? 'max-h-[60vh] opacity-100' : 'max-h-0 opacity-0'
                }`}
                style={{ overflowY: openIndex === index ? 'auto' : 'hidden', WebkitOverflowScrolling: 'touch' }}
              >
                <div className="px-6 pb-5 pt-2">
                  <p className="text-slate-700 leading-relaxed">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-amber-50 border-l-4 border-amber-500 rounded-r-2xl p-6 mb-16 shadow-sm">
          <div className="flex items-start">
            <AlertTriangle className="text-amber-600 mt-1 mr-4 flex-shrink-0" size={24} />
            <div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">
                Critical Safety Note
              </h2>
              <p className="text-slate-700 leading-relaxed">
                Psychedelic-assisted therapy should only be performed under the supervision of qualified medical professionals. Attempting to self-medicate for serious mental health conditions can lead to re-traumatization or physical harm.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 mb-16">
          <h2 className="text-3xl font-sans font-bold text-slate-800 mb-8">
            Quick Tips for the Journey
          </h2>

          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-bold text-teal-700 mb-3">
                1. Master the 'Set and Setting'
              </h3>
              <div className="space-y-4 text-slate-700 leading-relaxed">
                <p>
                  <span className="font-semibold text-slate-800">Set (The Internal Map):</span> Enter with an intention, not a goal. A goal is rigid; an intention is fluid ('I am open to what my body needs to show me').
                </p>
                <p>
                  <span className="font-semibold text-slate-800">Setting (The Safe Harbor):</span> Ensure your physical space is a 'soft landing.' Dim lighting, weighted blankets, and zero responsibilities for 24 hours. Your nervous system won't open up if it's scanning for external threats.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-8">
              <h3 className="text-xl font-bold text-teal-700 mb-3">
                2. Breath is Your Anchor
              </h3>
              <div className="space-y-4 text-slate-700 leading-relaxed">
                <p>
                  If the 'currents' of the experience become too strong, return to your breath. It is the bridge between your conscious mind and your autonomic nervous system.
                </p>
                <p>
                  <span className="font-semibold text-slate-800">The Tip:</span> Use a slow, 'low and slow' diaphragmatic breath to signal to your amygdala that you are safe in this moment.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-8">
              <h3 className="text-xl font-bold text-teal-700 mb-3">
                3. Find Your 'Touchstone'
              </h3>
              <div className="space-y-4 text-slate-700 leading-relaxed">
                <p>
                  Identify a physical anchor before you begin. This could be a smooth stone, a piece of fabric, or even the feeling of your feet on the floor.
                </p>
                <p>
                  <span className="font-semibold text-slate-800">The Approach:</span> When things feel 'placeless' or overwhelming, physically touching your anchor reminds your brain that your body is still present and safe.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-8">
              <h3 className="text-xl font-bold text-teal-700 mb-3">
                4. Radical Curiosity (The 'Atlas' Mindset)
              </h3>
              <div className="space-y-4 text-slate-700 leading-relaxed">
                <p>
                  If a difficult image or feeling arises, don't push it away—that creates internal friction. Instead, ask it: 'What are you trying to protect me from?' or 'What do you have to show me?'
                </p>
                <p>
                  <span className="font-semibold text-slate-800">The Tip:</span> View every sensation as a 'landmark' on your map. You don't have to like the landmark to acknowledge it exists.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-8">
              <h3 className="text-xl font-bold text-teal-700 mb-3">
                5. Release the 'Expected Outcome'
              </h3>
              <div className="space-y-4 text-slate-700 leading-relaxed">
                <p>
                  Trauma often makes us crave control. However, the medicine often gives you the 'basement' work (cleaning up foundations) before it gives you the 'balcony' work (enlightenment).
                </p>
                <p>
                  <span className="font-semibold text-slate-800">The Rule:</span> Trust that whatever comes up is what is 'top of the pile' for your healing.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-8">
              <h3 className="text-xl font-bold text-teal-700 mb-3">
                6. 'In Through, Not Around'
              </h3>
              <div className="space-y-4 text-slate-700 leading-relaxed">
                <p>
                  The only way to discharge stored traumatic energy is to go through the sensation. If you feel shaking, let yourself shake. If you feel heat, notice the heat. Your body is finally finishing a 'stress cycle' that has been stuck for years.
                </p>
              </div>
            </div>

            <div className="bg-teal-50 rounded-2xl p-6 mt-8 border border-teal-200">
              <p className="text-slate-800 leading-relaxed">
                <span className="font-bold text-teal-800">Mind Atlas Integration Tip:</span> The journey doesn't end when the medicine wears off; that is just when the map is finished being drawn. The 'Integration' phase is where you learn to live in the new territory you've discovered.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
