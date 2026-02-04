import { useState, useEffect } from 'react';
import { ArrowRight, ArrowLeft, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { trackAssessmentCompletion, trackEvent, trackAssessmentProgress } from '../lib/analytics';
import { ToolAccessWrapper } from '../components/ToolAccessWrapper';
import { ModalityMatcherPreview } from '../components/tools/previews/ModalityMatcherPreview';

interface NavigationProps {
  onNavigate: (page: string) => void;
}

interface Question {
  id: number;
  question: string;
  options: {
    letter: 'A' | 'B' | 'C' | 'D';
    text: string;
    modality: string;
  }[];
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    question: 'When I think about a helpful therapy session, I prefer to focus on...',
    options: [
      { letter: 'A', text: 'The sensations and safety within my body', modality: 'Somatic' },
      { letter: 'B', text: 'Taking practical steps toward my life goals', modality: 'ACT' },
      { letter: 'C', text: "Understanding the different 'parts' of my personality", modality: 'IFS' },
      { letter: 'D', text: 'Exploring my history and current feelings freely', modality: 'Flow' }
    ]
  },
  {
    id: 2,
    question: "When I'm under pressure, my biggest challenge is usually...",
    options: [
      { letter: 'A', text: "Feeling physically 'stuck', frozen, or tense", modality: 'Somatic' },
      { letter: 'B', text: 'Getting hooked by repetitive, negative thoughts', modality: 'ACT' },
      { letter: 'C', text: "Feeling like I have an inner critic or 'saboteur'", modality: 'IFS' },
      { letter: 'D', text: 'A general sense of being lost or disconnected', modality: 'Flow' }
    ]
  },
  {
    id: 3,
    question: "When I feel conflicted (e.g., 'A part of me wants this, but another part is scared'), I want to...",
    options: [
      { letter: 'A', text: 'Learn to breathe through the physical tension it causes', modality: 'Somatic' },
      { letter: 'B', text: 'Accept the feeling and do what matters anyway', modality: 'ACT' },
      { letter: 'C', text: 'Get to know those different parts and why they are scared', modality: 'IFS' },
      { letter: 'D', text: 'Talk it out until I gain a new perspective', modality: 'Flow' }
    ]
  },
  {
    id: 4,
    question: 'I feel most comfortable in a therapeutic environment that is...',
    options: [
      { letter: 'A', text: 'Focused on grounding and physical self-regulation', modality: 'Somatic' },
      { letter: 'B', text: 'Structured with tools, skills, and values-based homework', modality: 'ACT' },
      { letter: 'C', text: 'Focused on deep, compassionate inner-child or self-work', modality: 'IFS' },
      { letter: 'D', text: 'Open-ended, conversational, and intuitive', modality: 'Flow' }
    ]
  },
  {
    id: 5,
    question: 'My relationship with my thoughts is best described as...',
    options: [
      { letter: 'A', text: "I often feel thoughts are secondary to my physical 'gut' feelings", modality: 'Somatic' },
      { letter: 'B', text: "I struggle with overthinking and need tools to 'unhook'", modality: 'ACT' },
      { letter: 'C', text: 'I feel like my thoughts belong to different versions of myself', modality: 'IFS' },
      { letter: 'D', text: 'I enjoy exploring the deep meaning behind my thoughts', modality: 'Flow' }
    ]
  },
  {
    id: 6,
    question: 'In my healing journey, I feel it is most important to...',
    options: [
      { letter: 'A', text: 'Release the stress my body has stored over the years', modality: 'Somatic' },
      { letter: 'B', text: 'Focus on the present moment and my future actions', modality: 'ACT' },
      { letter: 'C', text: "Heal the 'inner child' parts that are still carrying old burdens", modality: 'IFS' },
      { letter: 'D', text: 'Connect the dots between my past patterns and today', modality: 'Flow' }
    ]
  },
  {
    id: 7,
    question: 'When a big emotion hits, my natural instinct is to...',
    options: [
      { letter: 'A', text: 'Need a way to calm my nervous system physically', modality: 'Somatic' },
      { letter: 'B', text: 'Try to stay mindful and not let the emotion drive my behavior', modality: 'ACT' },
      { letter: 'C', text: "Ask myself which 'part' of me is feeling this so intensely", modality: 'IFS' },
      { letter: 'D', text: 'Sit with the feeling and explore it through words', modality: 'Flow' }
    ]
  },
  {
    id: 8,
    question: 'I feel most empowered when I...',
    options: [
      { letter: 'A', text: 'Feel physically strong, safe, and regulated', modality: 'Somatic' },
      { letter: 'B', text: 'Live a life that aligns with my core values', modality: 'ACT' },
      { letter: 'C', text: 'Feel at peace with all the different aspects of my mind', modality: 'IFS' },
      { letter: 'D', text: 'Feel deeply understood and heard by another person', modality: 'Flow' }
    ]
  },
  {
    id: 9,
    question: "How connected do you feel to your physical 'Self'?",
    options: [
      { letter: 'A', text: 'I am very sensitive to body cues and want to use them to heal', modality: 'Somatic' },
      { letter: 'B', text: "I'd rather focus on my mental flexibility than my body", modality: 'ACT' },
      { letter: 'C', text: "I feel my body 'holds' different emotions for different parts of me", modality: 'IFS' },
      { letter: 'D', text: 'I see my body and mind as one general experience', modality: 'Flow' }
    ]
  },
  {
    id: 10,
    question: "If therapy could give me one thing today, I would choose...",
    options: [
      { letter: 'A', text: 'A calm and settled nervous system', modality: 'Somatic' },
      { letter: 'B', text: 'The ability to move forward despite my anxiety', modality: 'ACT' },
      { letter: 'C', text: "A loving relationship with my internal 'Self'", modality: 'IFS' },
      { letter: 'D', text: "Clear insight into my life's narrative and patterns", modality: 'Flow' }
    ]
  }
];

export function ModalityMatcherPage({ onNavigate }: NavigationProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [result, setResult] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [savedToHub, setSavedToHub] = useState(false);
  const { user } = useAuth();

  const progress = ((currentQuestion + 1) / QUESTIONS.length) * 100;

  useEffect(() => {
    trackEvent('assessment_started', {
      assessment_type: 'modality_matcher',
      total_questions: QUESTIONS.length,
    });
  }, []);

  const handleExit = () => {
    onNavigate(user ? 'hub' : 'home');
  };

  const handleAnswer = (modality: string) => {
    setSelectedAnswer(modality);
  };

  const handleNext = () => {
    if (!selectedAnswer) return;

    const newAnswers = [...answers, selectedAnswer];
    setAnswers(newAnswers);
    setSelectedAnswer(null);

    trackAssessmentProgress('modality_matcher', newAnswers.length, QUESTIONS.length);

    if (currentQuestion === QUESTIONS.length - 1) {
      calculateResult(newAnswers);
    } else {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handleSkip = () => {
    const newAnswers = [...answers, ''];
    setAnswers(newAnswers);
    setSelectedAnswer(null);

    trackAssessmentProgress('modality_matcher', newAnswers.length, QUESTIONS.length);

    if (currentQuestion === QUESTIONS.length - 1) {
      calculateResult(newAnswers);
    } else {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handleBack = () => {
    if (currentQuestion > 0) {
      const previousAnswers = answers.slice(0, -1);
      setAnswers(previousAnswers);
      setSelectedAnswer(answers[answers.length - 1] || null);
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateResult = async (finalAnswers: string[]) => {
    const scores: { [key: string]: number } = {
      'Somatic': 0,
      'ACT': 0,
      'IFS': 0,
      'Flow': 0
    };

    finalAnswers.forEach(answer => {
      if (answer && scores[answer] !== undefined) {
        scores[answer]++;
      }
    });

    const maxScore = Math.max(...Object.values(scores));
    const topModalities = Object.keys(scores).filter(key => scores[key] === maxScore);

    let finalResult: string;
    if (topModalities.length > 1) {
      finalResult = 'Integrative/Eclectic';
    } else {
      finalResult = topModalities[0];
    }

    setResult(finalResult);
    setShowResults(true);

    if (user) {
      await saveResult(finalResult, scores);
    }
  };

  const saveResult = async (modalityResult: string, scores: { [key: string]: number }) => {
    if (!user) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('modality_matcher_results')
        .insert({
          user_id: user.id,
          top_match: modalityResult,
          scores: scores,
          completed_at: new Date().toISOString()
        });

      if (error) throw error;

      trackAssessmentCompletion('modality_matcher');
      trackEvent('modality_matcher_completed', {
        top_match: modalityResult,
        scores: scores,
        is_logged_in: true,
      });

      setSavedToHub(true);
    } catch (error) {
      console.error('Error saving modality result:', error);
      trackEvent('assessment_save_failed', {
        assessment_type: 'modality_matcher',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setSaving(false);
    }
  };

  const getResultDescription = (modality: string) => {
    switch (modality) {
      case 'Somatic':
        return {
          title: 'Somatic Therapy',
          description: 'Your results suggest that Somatic therapy may resonate with you. This approach focuses on the connection between mind and body, helping you process trauma and stress through physical awareness and regulation. Somatic therapy emphasizes nervous system regulation, grounding techniques, and releasing stored tension from the body.',
          strengths: 'Body awareness, physical grounding, nervous system regulation, trauma release through embodiment'
        };
      case 'ACT':
        return {
          title: 'Acceptance and Commitment Therapy (ACT)',
          description: 'Your results suggest that ACT may be a good fit for you. This evidence-based approach helps you develop psychological flexibility by accepting difficult thoughts and feelings while taking committed action toward your values. ACT focuses on mindfulness, defusion from unhelpful thoughts, and living a meaningful life aligned with what matters most to you.',
          strengths: 'Values clarification, cognitive defusion, present-moment awareness, committed action despite discomfort'
        };
      case 'IFS':
        return {
          title: 'Internal Family Systems (IFS)',
          description: 'Your results suggest that Internal Family Systems therapy may resonate with you. This approach views the mind as containing multiple "parts" with different perspectives and feelings. IFS helps you develop a compassionate relationship with all parts of yourself, especially those carrying burdens from the past. It emphasizes self-leadership and internal harmony.',
          strengths: 'Understanding inner conflicts, healing inner child parts, self-compassion, integration of fragmented aspects'
        };
      case 'Flow':
        return {
          title: 'Flow/Integrative Therapy',
          description: 'Your results suggest that a flexible, conversational approach may work best for you. Flow therapy is open-ended and intuitive, following your unique process and allowing exploration of thoughts, feelings, and life patterns as they emerge naturally. This approach values the therapeutic relationship and adapts to your needs in the moment.',
          strengths: 'Deep exploration, narrative understanding, relational healing, flexible and intuitive process'
        };
      case 'Integrative/Eclectic':
        return {
          title: 'Integrative/Eclectic Approach',
          description: 'Your results suggest that you may benefit from an integrative approach that draws from multiple therapeutic modalities. This means your healing journey might be best supported by combining elements from different approaches based on your needs in each moment. An integrative therapist can adapt their methods to what serves you best.',
          strengths: 'Flexibility, personalized treatment, drawing from multiple evidence-based approaches, holistic healing'
        };
      default:
        return {
          title: 'Your Modality Match',
          description: 'Thank you for completing the Modality Matcher.',
          strengths: ''
        };
    }
  };

  if (showResults) {
    const resultInfo = getResultDescription(result);
    return (
      <div className="min-h-screen bg-gradient-to-b from-sand-50 to-white py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg border-2 border-forest-900/10 p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-eucalyptus-100 rounded-full mb-4">
                <span className="text-3xl">✨</span>
              </div>
              <h1 className="text-3xl font-serif font-bold text-forest-900 mb-2">
                Your Modality Match
              </h1>
              <p className="text-xl font-semibold text-eucalyptus-600">
                {resultInfo.title}
              </p>
            </div>

            {savedToHub && user && (
              <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-eucalyptus-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-eucalyptus-900">
                    Saved to My Hub! Your modality result is now available in your Integration Hub.
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-6 mb-8">
              <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
                <div className="flex items-start">
                  <AlertCircle className="text-amber-600 mt-1 mr-3 flex-shrink-0" size={20} />
                  <p className="text-sm text-amber-800">
                    <strong>Important:</strong> This is an educational tool, not a clinical diagnosis. Your results are meant to guide exploration and conversation with a qualified therapist.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-forest-900 mb-3">About Your Match</h2>
                <p className="text-mist-700 leading-relaxed">
                  {resultInfo.description}
                </p>
              </div>

              {resultInfo.strengths && (
                <div>
                  <h2 className="text-lg font-semibold text-forest-900 mb-3">Key Strengths</h2>
                  <p className="text-mist-700 leading-relaxed">
                    {resultInfo.strengths}
                  </p>
                </div>
              )}

              <div className="bg-eucalyptus-50 p-6 rounded-lg">
                <h3 className="font-semibold text-forest-900 mb-2">Next Steps</h3>
                <ul className="space-y-2 text-mist-700">
                  <li className="flex items-start">
                    <span className="text-eucalyptus-600 mr-2">•</span>
                    <span>Explore resources related to {result === 'Integrative/Eclectic' ? 'various therapeutic approaches' : resultInfo.title}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-eucalyptus-600 mr-2">•</span>
                    <span>Consider discussing this result with a qualified therapist</span>
                  </li>
                  {user && (
                    <li className="flex items-start">
                      <span className="text-eucalyptus-600 mr-2">•</span>
                      <span>Your result has been saved to your journey for future reference</span>
                    </li>
                  )}
                </ul>
              </div>
            </div>

            {!user && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-amber-900">
                  To save these results and track your progress in 'My Hub,' please{' '}
                  <button
                    onClick={() => onNavigate('home')}
                    className="font-semibold underline hover:text-amber-700"
                  >
                    Sign In
                  </button>
                  {' '}or{' '}
                  <button
                    onClick={() => onNavigate('home')}
                    className="font-semibold underline hover:text-amber-700"
                  >
                    Create an Account
                  </button>
                  .
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <button
                  onClick={() => onNavigate('hub')}
                  className="px-6 py-3 bg-eucalyptus-600 text-white rounded-lg hover:bg-eucalyptus-700 transition-colors font-semibold"
                >
                  View My Journey
                </button>
              ) : (
                <button
                  onClick={() => onNavigate('home')}
                  className="px-6 py-3 bg-eucalyptus-600 text-white rounded-lg hover:bg-eucalyptus-700 transition-colors font-semibold"
                >
                  Return Home
                </button>
              )}
              <button
                onClick={() => onNavigate('resources')}
                className="px-6 py-3 bg-white text-eucalyptus-600 border-2 border-eucalyptus-600 rounded-lg hover:bg-eucalyptus-50 transition-colors font-semibold"
              >
                Explore Resources
              </button>
            </div>

            {saving && (
              <p className="text-center text-sm text-mist-600 mt-4">
                Saving your results...
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <ToolAccessWrapper
      toolName="Modality Matcher"
      toolDescription="Discover which therapeutic approaches align best with your needs and goals."
      previewComponent={<ModalityMatcherPreview />}
    >
      <div className="min-h-screen bg-gradient-to-b from-sand-50 to-white py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-sand-200 p-8 mb-8">
            <p className="text-lg text-mist-700 leading-relaxed mb-6">
              Think of the Modality Matcher as a personal compass for your healing. There are dozens of different types of therapy, and trying to pick one can feel like staring at a map in a different language. This tool asks you a few simple questions about how you're feeling and what you're looking for to help find a style that fits your personality.
            </p>

            <div className="space-y-4">
              <h3 className="text-xl font-serif font-medium text-forest-900">
                How it supports you:
              </h3>

              <div className="space-y-3 text-mist-700">
                <p className="leading-relaxed">
                  <span className="font-semibold text-forest-900">Takes the guesswork out:</span> We've done the research on what works for different types of stress and trauma. This tool narrows down the list so you don't have to spend hours searching.
                </p>

                <p className="leading-relaxed">
                  <span className="font-semibold text-forest-900">Puts you in the driver's seat:</span> You get to decide what feels right. We just give you the "menu" that best matches your needs.
                </p>

                <p className="leading-relaxed">
                  <span className="font-semibold text-forest-900">Focuses on your comfort:</span> Whether you prefer talking it out or focusing on how your body feels, this helps you find a method that won't leave you feeling overwhelmed.
                </p>
              </div>
            </div>
          </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-serif font-bold text-forest-900">
              Modality Matcher
            </h1>
            <button
              onClick={handleExit}
              className="flex items-center text-mist-600 hover:text-clay-700 transition-colors"
              aria-label="Exit"
            >
              <X size={24} />
            </button>
          </div>

          <div className="bg-white rounded-full h-3 shadow-inner overflow-hidden">
            <div
              className="h-full bg-eucalyptus-500 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-mist-600 mt-2 text-center">
            Question {currentQuestion + 1} of {QUESTIONS.length}
          </p>
        </div>

        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded mb-6">
          <div className="flex items-start">
            <AlertCircle className="text-amber-600 mt-1 mr-3 flex-shrink-0" size={20} />
            <p className="text-sm text-amber-800">
              <strong>Disclaimer:</strong> This is an educational tool, not a clinical diagnosis. Your responses help guide exploration of therapeutic approaches that may resonate with you.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg border-2 border-forest-900/10 p-8">
          <h2 className="text-xl font-serif font-semibold text-forest-900 mb-6">
            {QUESTIONS[currentQuestion].question}
          </h2>

          <div className="space-y-3 mb-8">
            {QUESTIONS[currentQuestion].options.map((option) => (
              <button
                key={option.letter}
                onClick={() => handleAnswer(option.modality)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  selectedAnswer === option.modality
                    ? 'border-eucalyptus-500 bg-eucalyptus-50 shadow-md'
                    : 'border-sand-300 hover:border-eucalyptus-300 hover:bg-sand-50'
                }`}
              >
                <div className="flex items-start">
                  <span className="font-semibold text-eucalyptus-600 mr-3 mt-0.5">
                    {option.letter}.
                  </span>
                  <span className="text-forest-900">{option.text}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="flex justify-between items-center">
            <button
              onClick={handleBack}
              disabled={currentQuestion === 0}
              className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
                currentQuestion === 0
                  ? 'text-mist-400 cursor-not-allowed'
                  : 'text-mist-700 hover:bg-sand-100'
              }`}
            >
              <ArrowLeft size={20} className="mr-1" />
              Back
            </button>

            <button
              onClick={handleSkip}
              className="px-4 py-2 text-mist-600 hover:text-mist-800 transition-colors"
            >
              Skip
            </button>

            <button
              onClick={handleNext}
              disabled={!selectedAnswer}
              className={`flex items-center px-6 py-3 rounded-lg font-semibold transition-colors ${
                selectedAnswer
                  ? 'bg-eucalyptus-600 text-white hover:bg-eucalyptus-700 shadow-md'
                  : 'bg-sand-300 text-mist-400 cursor-not-allowed'
              }`}
            >
              {currentQuestion === QUESTIONS.length - 1 ? 'Finish' : 'Next'}
              <ArrowRight size={20} className="ml-1" />
            </button>
          </div>
        </div>
      </div>
    </div>
    </ToolAccessWrapper>
  );
}
