import { BookOpen } from 'lucide-react';
import { BackButton } from '../components/BackButton';

interface BooksArticlesPageProps {
  onNavigate: (page: string) => void;
}

export function BooksArticlesPage({ onNavigate }: BooksArticlesPageProps) {
  return (
    <div className="bg-gradient-to-b from-stone-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mr-4">
              <BookOpen className="text-blue-700" size={32} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
              Books & Articles
            </h1>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Evidence-based literature on psychedelic science, integration practices, and consciousness exploration. All resources are peer-reviewed, trauma-informed, and non-biased.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 md:p-12">
          <div className="space-y-12">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b-2 border-blue-200 pb-3">
                Research Papers & Studies
              </h2>
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Trauma-Informed Care in Psychedelic Therapy Research
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    Neuropsychiatric Disease and Treatment, 2024
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    This study examines the integration of trauma-informed principles into psychedelic-assisted therapy research and practice. It highlights the importance of recognizing trauma histories, ensuring safety, and creating collaborative therapeutic environments. The paper provides evidence-based recommendations for researchers and clinicians working with vulnerable populations.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Exploring Serotonergic Psychedelics as a Treatment for Personality Disorders
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    Center for Psychedelic & Consciousness Research, 2025
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    This research explores the potential of serotonergic psychedelics in treating personality disorders, examining mechanisms of action and therapeutic outcomes. The study emphasizes the need for careful patient selection, preparation, and integration support. Findings suggest promising applications while highlighting safety considerations and the importance of structured therapeutic frameworks.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b-2 border-blue-200 pb-3">
                Integration Guides
              </h2>
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Psychedelic Integration: An Analysis of the Concept and Its Practice
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    Frontiers in Psychology, 2022
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    This comprehensive analysis examines the concept of psychedelic integration and its practical applications in therapeutic and personal contexts. The authors explore various integration models, emphasizing the importance of ongoing support and meaning-making processes. The article provides a theoretical foundation for understanding how psychedelic experiences can be effectively woven into daily life.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Back From the Rabbit Hole: Practical Guidelines on Psychedelic Integration
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    Frontiers in Psychology, 2023
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    This practical guide offers evidence-based strategies for integrating psychedelic experiences safely and effectively. It addresses common challenges, provides structured approaches to processing difficult experiences, and emphasizes trauma-aware practices. The guidelines are grounded in clinical experience and research, offering actionable steps for both individuals and practitioners.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b-2 border-blue-200 pb-3">
                Personal Narratives
              </h2>
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Integration of Personal Psychedelic Experiences Into Clinical Practice
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    Journal of Psychedelic Studies, 2025
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    This peer-reviewed article explores how mental health practitioners integrate their own psychedelic experiences into their clinical work. It examines the ethical considerations, benefits, and challenges of personal experience informing professional practice. The narratives provide reflective insights into maintaining professional boundaries while drawing on lived experience.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Practitioner Perspectives on Extended Difficulties After Psychedelic Experiences
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    Harm Reduction Journal, 2025
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    This research presents practitioner perspectives on supporting individuals experiencing prolonged difficulties following psychedelic use. It addresses the importance of trauma-informed responses, appropriate referral pathways, and collaborative care approaches. The article contributes to harm reduction efforts by highlighting warning signs and effective intervention strategies.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b-2 border-blue-200 pb-3">
                Clinical Perspectives
              </h2>
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Trauma-Informed Care in Psychedelic Therapy Research
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    Neuropsychiatric Disease and Treatment, 2024
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    This clinical perspective examines how trauma-informed principles can be embedded within psychedelic therapy research protocols and treatment delivery. It addresses the need for careful screening, preparation, and aftercare for individuals with trauma histories. The article provides practical guidance for clinicians seeking to create safe and supportive therapeutic environments.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Clinical Guidelines for Psychedelic Integration
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    Frontiers in Psychology, 2023
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    These clinical guidelines offer evidence-based recommendations for supporting integration in therapeutic settings. The article outlines best practices for assessment, session structure, and follow-up care, with attention to individual differences and trauma considerations. It serves as a practical resource for clinicians incorporating psychedelic integration into their practice.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-stone-100 border border-stone-200 rounded-lg p-6">
          <p className="text-sm text-gray-600 leading-relaxed">
            All resources listed are peer-reviewed publications from reputable journals and research institutions. These materials are provided for educational purposes and reflect current evidence-based approaches to psychedelic science and integration practice.
          </p>
        </div>
      </div>
    </div>
  );
}
