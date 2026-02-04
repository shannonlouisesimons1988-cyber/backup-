import { Calendar, User } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { useState } from 'react';
import { StephImage, ShannonImage } from '../data/facilitatorImages';

interface FacilitatorsPageProps {
  onNavigate: (page: string) => void;
}

export function FacilitatorsPage({ onNavigate }: FacilitatorsPageProps) {
  const [stephImageError, setStephImageError] = useState(false);
  const [shannonImageError, setShannonImageError] = useState(false);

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
      <div className="min-h-screen relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-fixed opacity-10"
          style={{
            backgroundImage: 'url(https://images.pexels.com/photos/1407305/pexels-photo-1407305.jpeg?auto=compress&cs=tinysrgb&w=1920)',
            zIndex: 0
          }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50 via-sand-50/95 to-sand-50"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 fade-in">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-serif font-medium text-forest-900 mb-4">
            Meet Your Facilitators
          </h1>
          <p className="text-lg text-mist-700 max-w-3xl mx-auto leading-relaxed">
            Our facilitators bring years of clinical expertise, trauma-informed care, and a deeply compassionate approach to every session.
          </p>
        </div>

        <div className="max-w-4xl mx-auto mb-16 bg-gradient-to-br from-amber-50 to-sand-50 rounded-2xl p-8 border border-amber-200 shadow-sm">
          <h2 className="text-2xl font-serif font-medium text-forest-900 mb-4">
            A Coaching Relationship, Not Medical Advice
          </h2>
          <p className="text-mist-700 leading-relaxed mb-6">
            Steph and Shannon are registered Mental Health Nurses who bring clinical wisdom, compassionate presence, and years of experience supporting people through emotional and transformational work. Here on MindAtlas, their role is coaching, not medical care.
          </p>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="text-lg font-semibold text-forest-900 mb-3">They do not provide:</h3>
              <ul className="space-y-2 text-mist-700">
                <li className="flex items-start">
                  <span className="text-amber-600 mr-2">•</span>
                  <span>Medical advice</span>
                </li>
                <li className="flex items-start">
                  <span className="text-amber-600 mr-2">•</span>
                  <span>Diagnosis</span>
                </li>
                <li className="flex items-start">
                  <span className="text-amber-600 mr-2">•</span>
                  <span>Treatment plans</span>
                </li>
                <li className="flex items-start">
                  <span className="text-amber-600 mr-2">•</span>
                  <span>Medication or dosing guidance</span>
                </li>
                <li className="flex items-start">
                  <span className="text-amber-600 mr-2">•</span>
                  <span>Clinical risk assessment</span>
                </li>
                <li className="flex items-start">
                  <span className="text-amber-600 mr-2">•</span>
                  <span>Emergency or crisis support</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-forest-900 mb-3">Their work focuses on:</h3>
              <ul className="space-y-2 text-mist-700">
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Emotional integration</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Somatic grounding</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Meaning-making</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Nervous-system awareness</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Values-aligned action</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Gentle, evidence-based coaching</span>
                </li>
              </ul>
            </div>
          </div>

          <p className="text-mist-700 leading-relaxed text-center font-medium">
            MindAtlas is a supportive space for reflection and growth — not a medical or therapeutic service.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg border border-sand-200 overflow-hidden">
            <div className="p-8">
              <div className="flex justify-center mb-6">
                <div className="w-64 h-64 rounded-2xl overflow-hidden shadow-md bg-eucalyptus-100 flex items-center justify-center">
                  {!stephImageError ? (
                    <img
                      src={StephImage}
                      alt="Steph - Mental Health Nurse & Counselling Practitioner"
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={() => setStephImageError(true)}
                    />
                  ) : (
                    <User size={96} className="text-eucalyptus-600" strokeWidth={1.5} />
                  )}
                </div>
              </div>

              <div className="text-center mb-6">
                <h2 className="text-2xl font-serif font-medium text-forest-900 mb-2">
                  Steph
                </h2>
                <p className="text-eucalyptus-700 font-medium text-lg">
                  Mental Health Nurse & Counselling Practitioner
                </p>
              </div>

              <div className="text-mist-700 leading-relaxed space-y-4 mb-8">
                <p>
                  With over 15 years of experience as a Mental Health Nurse and a current focus on advanced counselling studies, Steph brings a deeply grounded, evidence-based approach to the MindAtlas team.
                </p>
                <p>
                  Originally from the UK, her practice is defined by an approachable and non-judgmental nature. Steph believes in the power of steady, compassionate support to facilitate healing.
                </p>
                <p>
                  Outside of her clinical work, she finds balance through her faith, the rhythm of swimming, and the quiet connection of spending time with horses.
                </p>
              </div>

              <button
                onClick={() => onNavigate('bookings')}
                className="w-full bg-eucalyptus-600 text-white py-3 px-6 rounded-lg hover:bg-eucalyptus-700 transition-all shadow-md font-medium flex items-center justify-center gap-2"
              >
                <Calendar size={20} />
                Book a 1:1 with Steph
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-sand-200 overflow-hidden">
            <div className="p-8">
              <div className="flex justify-center mb-6">
                <div className="w-64 h-64 rounded-2xl overflow-hidden shadow-md bg-eucalyptus-100 flex items-center justify-center">
                  {!shannonImageError ? (
                    <img
                      src={ShannonImage}
                      alt="Shannon - Mental Health Nurse & Psychedelic Researcher"
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={() => setShannonImageError(true)}
                    />
                  ) : (
                    <User size={96} className="text-eucalyptus-600" strokeWidth={1.5} />
                  )}
                </div>
              </div>

              <div className="text-center mb-6">
                <h2 className="text-2xl font-serif font-medium text-forest-900 mb-2">
                  Shannon
                </h2>
                <p className="text-eucalyptus-700 font-medium text-lg">
                  Mental Health Nurse & Psychedelic Researcher
                </p>
              </div>

              <div className="text-mist-700 leading-relaxed space-y-4 mb-8">
                <p>
                  Shannon is a Mental Health Nurse who has spent the last four years at the forefront of Ketamine-Assisted Psychotherapy (KAP) and international psychedelic research.
                </p>
                <p>
                  Her approach is clinical yet deeply human—trauma-informed, non-judgmental, and delivered with a touch of wit and humour to help ease the weight of deep work.
                </p>
                <p>
                  Shannon is driven by a love for nature, animals, and the big questions found in philosophy and music, ensuring that every session feels grounded in both science and soul.
                </p>
              </div>

              <button
                onClick={() => onNavigate('shannon-bookings')}
                className="w-full bg-eucalyptus-600 text-white py-3 px-6 rounded-lg hover:bg-eucalyptus-700 transition-all shadow-md font-medium flex items-center justify-center gap-2"
              >
                <Calendar size={20} />
                Book a 1:1 with Shannon
              </button>
            </div>
          </div>
        </div>

        <div className="mt-16 max-w-4xl mx-auto bg-eucalyptus-50 rounded-2xl p-8 border border-eucalyptus-200">
          <h3 className="text-2xl font-serif font-medium text-forest-900 mb-4 text-center">
            Trauma-Informed, Evidence-Based Care
          </h3>
          <p className="text-mist-700 leading-relaxed text-center">
            Both Steph and Shannon are registered Mental Health Nurses who bring clinical rigour, compassionate presence, and years of specialised training to their work. Whether you're preparing for a psychedelic experience, integrating insights, or simply seeking support, you're in safe, experienced hands.
          </p>
        </div>

        <div className="mt-20 max-w-5xl mx-auto">
          <h3 className="text-3xl font-serif font-medium text-forest-900 mb-12 text-center">
            Testimonials
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-md border border-sand-200">
              <p className="text-mist-700 leading-relaxed mb-4 italic">
                "I wish something like this existed when I first started. Everything would've made so much more sense."
              </p>
              <p className="text-forest-900 font-medium text-sm">
                — Sarah, 34
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md border border-sand-200">
              <p className="text-mist-700 leading-relaxed mb-4 italic">
                "The medicine was powerful, but I had no idea what to do afterwards. It's so easy to feel lost or like you're doing it wrong. MindAtlas gave me gentle guidance when I needed it most."
              </p>
              <p className="text-forest-900 font-medium text-sm">
                — Michael, 41
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md border border-sand-200">
              <p className="text-mist-700 leading-relaxed mb-4 italic">
                "What I appreciate is that I can take what's helpful and leave the rest. There's no pressure — just support."
              </p>
              <p className="text-forest-900 font-medium text-sm">
                — Aisha, 29
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md border border-sand-200">
              <p className="text-mist-700 leading-relaxed mb-4 italic">
                "It feels like the beginning of a whole new chapter in integration work. It's exciting to see something like this finally exist."
              </p>
              <p className="text-forest-900 font-medium text-sm">
                — Tom, 38
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md border border-sand-200">
              <p className="text-mist-700 leading-relaxed mb-4 italic">
                "I love how everything is broken into small, manageable pieces. I never feel rushed. It feels like a safe space to explore my inner world."
              </p>
              <p className="text-forest-900 font-medium text-sm">
                — Lily, 32
              </p>
            </div>
          </div>
        </div>
        </div>
      </div>
    </>
  );
}
