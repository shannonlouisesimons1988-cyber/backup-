import { useState, useEffect } from 'react';
import { Heart, Save, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { BackButton } from '../components/BackButton';
import { trackAssessmentCompletion, trackEvent, trackAssessmentProgress } from '../lib/analytics';
import { ToolAccessWrapper } from '../components/ToolAccessWrapper';
import { CoreBeliefsPreview } from '../components/tools/previews/CoreBeliefsPreview';

interface Props {
  onNavigate: (page: string) => void;
}

interface QuestionData {
  id: number;
  text: string;
  category: 'clinging' | 'hiding' | 'achieving' | 'pleasing' | 'perfecting' |
            'valuable' | 'safe' | 'capable' | 'author' | 'human';
  type: 'protective' | 'adaptive';
}

const questions: QuestionData[] = [
  // PART A: PROTECTIVE BELIEFS (The Survival Stories)

  // Category 1: Abandonment (The Belief: I must cling to be safe) - Q1-4
  { id: 1, text: "I worry that the people I care about will find someone better than me and leave", category: "clinging", type: "protective" },
  { id: 2, text: "I feel a deep sense of panic when I cannot get a hold of someone I am close to", category: "clinging", type: "protective" },
  { id: 3, text: "I find myself clinging to people because I am afraid of being alone", category: "clinging", type: "protective" },
  { id: 4, text: "I often feel that my relationships are unstable and could end at any moment", category: "clinging", type: "protective" },

  // Category 2: Defectiveness (The Belief: I must hide my true self) - Q5-8
  { id: 5, text: "I often feel that if people really knew me, they wouldn't like me", category: "hiding", type: "protective" },
  { id: 6, text: "I feel fundamentally different or \"broken\" compared to other people", category: "hiding", type: "protective" },
  { id: 7, text: "I am ashamed of my perceived flaws and try hard to hide them", category: "hiding", type: "protective" },
  { id: 8, text: "I struggle to accept compliments because I don't believe they are true", category: "hiding", type: "protective" },

  // Category 3: Failure (The Belief: I must achieve to be worthy) - Q9-12
  { id: 9, text: "I often feel like an imposter and that I will be exposed as incompetent", category: "achieving", type: "protective" },
  { id: 10, text: "When I make a mistake, I feel like a total failure rather than someone who just messed up", category: "achieving", type: "protective" },
  { id: 11, text: "I rely heavily on others' opinions to make decisions because I don't trust my own judgment", category: "achieving", type: "protective" },
  { id: 12, text: "I feel that I haven't achieved as much as my peers, regardless of my actual success", category: "achieving", type: "protective" },

  // Category 4: Subjugation (The Belief: I must please others to survive) - Q13-16
  { id: 13, text: "I find it terrifying to say \"no\" because I fear anger or rejection", category: "pleasing", type: "protective" },
  { id: 14, text: "I focus so much on others' needs that I don't even know what I want for myself", category: "pleasing", type: "protective" },
  { id: 15, text: "I feel guilty when I do something just for me", category: "pleasing", type: "protective" },
  { id: 16, text: "I often feel controlled by others or trapped in my obligations", category: "pleasing", type: "protective" },

  // Category 5: Unrelenting Standards (The Belief: I must be perfect to be okay) - Q17-20
  { id: 17, text: "I feel that if I stop working hard or being vigilant, everything will fall apart", category: "perfecting", type: "protective" },
  { id: 18, text: "I am extremely critical of myself when I am not productive", category: "perfecting", type: "protective" },
  { id: 19, text: "I feel irritated or anxious when things (or people) are disorganized or inefficient", category: "perfecting", type: "protective" },
  { id: 20, text: "I find it very hard to relax and just \"be\" without doing something useful", category: "perfecting", type: "protective" },

  // PART B: ADAPTIVE BELIEFS (The Inner Truths)

  // Category 6: Self-Worth (The Truth: I am inherently valuable) - Q21-24
  { id: 21, text: "I believe that my value as a person doesn't change based on my productivity", category: "valuable", type: "adaptive" },
  { id: 22, text: "I can identify qualities in myself that I truly respect", category: "valuable", type: "adaptive" },
  { id: 23, text: "I feel I deserve to be treated with kindness, regardless of my mistakes", category: "valuable", type: "adaptive" },
  { id: 24, text: "I know that I am \"enough\" exactly as I am right now", category: "valuable", type: "adaptive" },

  // Category 7: Secure Attachment (The Truth: I am safe to connect) - Q25-28
  { id: 25, text: "I believe that most people are fundamentally well-intentioned", category: "safe", type: "adaptive" },
  { id: 26, text: "I feel comfortable being myself around others without a \"mask\"", category: "safe", type: "adaptive" },
  { id: 27, text: "I trust that my close friends will be there for me if I truly need them", category: "safe", type: "adaptive" },
  { id: 28, text: "I find it easy to give and receive affection", category: "safe", type: "adaptive" },

  // Category 8: Self-Efficacy (The Truth: I am capable and resourceful) - Q29-32
  { id: 29, text: "I have a track record of getting through difficult things", category: "capable", type: "adaptive" },
  { id: 30, text: "I trust my ability to learn new skills when faced with a challenge", category: "capable", type: "adaptive" },
  { id: 31, text: "I can make decisions for myself and feel confident in them", category: "capable", type: "adaptive" },
  { id: 32, text: "I view obstacles as opportunities to grow rather than just threats", category: "capable", type: "adaptive" },

  // Category 9: Self-Directedness (The Truth: I am the author of my path) - Q33-36
  { id: 33, text: "I am clear about what my own values and needs are", category: "author", type: "adaptive" },
  { id: 34, text: "I feel empowered to set boundaries that protect my energy", category: "author", type: "adaptive" },
  { id: 35, text: "I choose my actions based on what matters to me, not just to please others", category: "author", type: "adaptive" },
  { id: 36, text: "I feel like the \"author\" of my own life story", category: "author", type: "adaptive" },

  // Category 10: Self-Compassion (The Truth: I am allowed to be human) - Q37-40
  { id: 37, text: "I can forgive myself when I make a mistake", category: "human", type: "adaptive" },
  { id: 38, text: "I prioritize rest and play without feeling like I have to \"earn\" it", category: "human", type: "adaptive" },
  { id: 39, text: "I talk to myself with the same kindness I would give a dear friend", category: "human", type: "adaptive" },
  { id: 40, text: "I accept that being human means being imperfect", category: "human", type: "adaptive" },
];


export function IDCoreBeliefPage({ onNavigate }: Props) {
  const { user } = useAuth();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<Record<number, number>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadSavedProgress();
    trackEvent('assessment_started', {
      assessment_type: 'id_core_beliefs',
      total_questions: questions.length,
    });
  }, []);

  const loadSavedProgress = async () => {
    // Try loading from sessionStorage first (for non-logged-in users)
    const sessionData = sessionStorage.getItem('id_core_beliefs_progress');
    if (sessionData) {
      try {
        const parsed = JSON.parse(sessionData);
        setResponses(parsed);
        return;
      } catch (e) {
        console.error('Error parsing session data:', e);
      }
    }

    // Load from database if logged in
    if (!user) return;

    try {
      const { data } = await supabase
        .from('core_beliefs_assessments')
        .select('raw_responses')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data && data.raw_responses) {
        setResponses(data.raw_responses);
      }
    } catch (err) {
      console.error('Error loading progress:', err);
    }
  };

  const handleResponse = (questionId: number, value: number) => {
    const newResponses = { ...responses, [questionId]: value };
    setResponses(newResponses);

    // Auto-save to sessionStorage as backup for all users
    sessionStorage.setItem('id_core_beliefs_progress', JSON.stringify(newResponses));

    // Track question-level progress
    trackAssessmentProgress('id_core_beliefs', Object.keys(newResponses).length, questions.length);
  };

  const saveProgress = async () => {
    setIsSaving(true);
    setError('');

    try {
      // Save to sessionStorage for non-logged-in users
      if (!user) {
        sessionStorage.setItem('id_core_beliefs_progress', JSON.stringify(responses));
        setIsSaving(false);
        return;
      }

      // Save to database for logged-in users
      const { error } = await supabase
        .from('core_beliefs_assessments')
        .upsert({
          user_id: user.id,
          assessment_type: 'ID_CORE_BELIEFS',
          raw_responses: responses,
          protective_scores: {},
          adaptive_scores: {},
        }, {
          onConflict: 'user_id'
        });

      if (error) throw error;
    } catch (err) {
      console.error('Error saving progress:', err);
      setError('Unable to save progress. Your responses are stored in your browser temporarily.');
    } finally {
      setIsSaving(false);
    }
  };

  const calculateScores = () => {
    const protectiveScores = {
      clinging: 0,
      hiding: 0,
      achieving: 0,
      pleasing: 0,
      perfecting: 0,
    };

    const adaptiveScores = {
      valuable: 0,
      safe: 0,
      capable: 0,
      author: 0,
      human: 0,
    };

    questions.forEach(q => {
      const score = responses[q.id] || 0;
      if (q.type === 'protective') {
        protectiveScores[q.category as keyof typeof protectiveScores] += score;
      } else {
        adaptiveScores[q.category as keyof typeof adaptiveScores] += score;
      }
    });

    return { protectiveScores, adaptiveScores };
  };

  const handleSubmit = async () => {
    const { protectiveScores, adaptiveScores } = calculateScores();

    setIsSaving(true);
    setError('');

    trackEvent('assessment_submit_started', {
      assessment_type: 'id_core_beliefs',
      questions_completed: Object.keys(responses).length,
    });

    try {
      if (user) {
        // Save to database for logged-in users
        const { data, error } = await supabase
          .from('core_beliefs_assessments')
          .insert({
            user_id: user.id,
            assessment_type: 'ID_CORE_BELIEFS',
            raw_responses: responses,
            protective_scores: protectiveScores,
            adaptive_scores: adaptiveScores,
            completed_at: new Date().toISOString(),
          })
          .select()
          .maybeSingle();

        if (error) throw error;

        trackAssessmentCompletion('id_core_beliefs');
        trackEvent('id_core_beliefs_completed', {
          protective_scores: protectiveScores,
          adaptive_scores: adaptiveScores,
          is_logged_in: true,
        });

        setShowCompletion(true);
        setTimeout(() => {
          onNavigate(`id-core-belief-results?id=${data.id}`);
        }, 2000);
      } else {
        // Store results in sessionStorage for non-logged-in users
        const resultsData = {
          protective_scores: protectiveScores,
          adaptive_scores: adaptiveScores,
          completed_at: new Date().toISOString(),
          raw_responses: responses,
        };
        sessionStorage.setItem('id_core_beliefs_results', JSON.stringify(resultsData));

        trackAssessmentCompletion('id_core_beliefs');
        trackEvent('id_core_beliefs_completed', {
          protective_scores: protectiveScores,
          adaptive_scores: adaptiveScores,
          is_logged_in: false,
        });

        setShowCompletion(true);
        setTimeout(() => {
          onNavigate('id-core-belief-results');
        }, 2000);
      }
    } catch (err) {
      console.error('Error submitting assessment:', err);
      setError('Unable to save your results. They will be stored temporarily in your browser.');

      trackEvent('assessment_save_failed', {
        assessment_type: 'id_core_beliefs',
        error: err instanceof Error ? err.message : 'Unknown error',
      });

      // Fallback: Store in sessionStorage anyway for non-logged-in or failed logged-in users
      const resultsData = {
        protective_scores: protectiveScores,
        adaptive_scores: adaptiveScores,
        completed_at: new Date().toISOString(),
        raw_responses: responses,
      };
      sessionStorage.setItem('id_core_beliefs_results', JSON.stringify(resultsData));

      // Still show results
      setShowCompletion(true);
      setTimeout(() => {
        onNavigate('id-core-belief-results');
      }, 2000);
    } finally {
      setIsSaving(false);
    }
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const currentQ = questions[currentQuestion];
  const isAnswered = responses[currentQ.id] !== undefined;
  const allAnswered = questions.every(q => responses[q.id] !== undefined);

  if (showCompletion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-eucalyptus-50 to-mist-50 flex items-center justify-center p-4">
        <div className="text-center">
          <CheckCircle2 className="w-20 h-20 text-eucalyptus-600 mx-auto mb-4 animate-pulse" />
          <h2 className="text-3xl font-bold text-mist-900 mb-2">Assessment Complete</h2>
          <p className="text-mist-600">Preparing your internal map...</p>
        </div>
      </div>
    );
  }

  return (
    <ToolAccessWrapper
      toolName="Core Beliefs Assessment"
      toolDescription="Identify and explore the core beliefs shaping your experience with this evidence-based assessment tool."
      previewComponent={<CoreBeliefsPreview />}
    >
      <div className="min-h-screen bg-gradient-to-br from-eucalyptus-50 via-white to-mist-50">
        <div className="max-w-4xl mx-auto px-4 pt-8 pb-6">
          <div className="bg-white rounded-lg shadow-sm border border-sand-200 p-8 mb-6">
            <h2 className="text-2xl font-serif font-bold text-forest-900 mb-4">
              The Core Belief Finder
            </h2>

            <p className="text-lg text-mist-700 leading-relaxed mb-6">
              The Core Belief Finder is a gentle way to look at the "hidden stories" we tell ourselves. Sometimes, when we go through hard times, our brains try to protect us by creating "rules" (like "I have to be perfect to be safe"). This quiz helps you identify those old rules that might be holding you back today.
            </p>

            <div className="space-y-4 mb-6">
              <h3 className="text-xl font-serif font-medium text-forest-900">
                How it supports you:
              </h3>

              <div className="space-y-3 text-mist-700">
                <p className="leading-relaxed">
                  <span className="font-semibold text-forest-900">It's not your fault:</span> It helps you realize that certain negative thoughts aren't "facts"—they are actually survival skills your brain picked up to help you get through tough times.
                </p>

                <p className="leading-relaxed">
                  <span className="font-semibold text-forest-900">Connects the dots:</span> Have you ever wondered why you react a certain way to a small event? This helps you see the "root" of that reaction so things start to make more sense.
                </p>

                <p className="leading-relaxed">
                  <span className="font-semibold text-forest-900">Small steps to big change:</span> Once you name a belief, it loses some of its power over you. It's the first step in writing a new, kinder story for yourself.
                </p>
              </div>
            </div>

            <div className="border-t border-sand-200 pt-6">
              <h3 className="text-xl font-serif font-medium text-forest-900 mb-3">
                You decide when to start
              </h3>
              <p className="text-mist-700 leading-relaxed">
                These tools are here whenever you're ready—there is no rush and no right or wrong way to use them. They are simply options to help you understand yourself a little better.
              </p>
            </div>
          </div>
        </div>

        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-mist-200">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <BackButton onNavigate={onNavigate} />

            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <h1 className="text-2xl font-bold text-mist-900">I.D. Core Beliefs</h1>
                <span className="text-sm text-mist-600">
                  Question {currentQuestion + 1} of {questions.length}
                </span>
              </div>

              <div className="w-full h-2 bg-mist-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-eucalyptus-400 to-eucalyptus-600 transition-all duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="bg-white rounded-2xl shadow-lg border border-mist-200 p-8 md:p-12 transition-all duration-500 ease-out">
            <div className="mb-8">
              <div className="inline-block px-4 py-2 bg-eucalyptus-50 rounded-full mb-4">
                <span className="text-sm font-medium text-eucalyptus-700">
                  {currentQ.type === 'protective' ? 'Protective Beliefs' : 'Adaptive Beliefs'}
                </span>
              </div>

              <h2 className="text-2xl md:text-3xl font-bold text-mist-900 mb-6 leading-relaxed">
                {currentQ.text}
              </h2>

              {error && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                  <p className="text-sm text-amber-800">{error}</p>
                </div>
              )}
            </div>

            <div className="space-y-4 mb-8">
              <p className="text-sm text-mist-600 text-center mb-4">
                How true does this feel for you right now?
              </p>

              <div className="grid grid-cols-6 gap-2 md:gap-4">
                {[0, 1, 2, 3, 4, 5].map(value => (
                  <button
                    key={value}
                    onClick={() => handleResponse(currentQ.id, value)}
                    className={`
                      p-4 md:p-6 rounded-xl border-2 transition-all duration-300
                      ${responses[currentQ.id] === value
                        ? 'border-eucalyptus-600 bg-eucalyptus-50 shadow-md scale-105'
                        : 'border-mist-200 bg-white hover:border-eucalyptus-300 hover:shadow-sm'
                      }
                    `}
                  >
                    <div className="text-2xl md:text-3xl font-bold text-mist-900 mb-1">
                      {value}
                    </div>
                    <div className="text-xs text-mist-600">
                      {value === 0 && 'Never'}
                      {value === 1 && 'Rarely'}
                      {value === 2 && 'Sometimes'}
                      {value === 3 && 'Often'}
                      {value === 4 && 'Very Often'}
                      {value === 5 && 'Always'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-mist-200">
              <button
                onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                disabled={currentQuestion === 0}
                className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-mist-300 rounded-xl text-mist-700 font-medium hover:bg-mist-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <ArrowLeft className="w-5 h-5" />
                Previous
              </button>

              <button
                onClick={saveProgress}
                disabled={isSaving}
                className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-eucalyptus-300 bg-eucalyptus-50 rounded-xl text-eucalyptus-700 font-medium hover:bg-eucalyptus-100 disabled:opacity-50 transition-all"
              >
                <Save className="w-5 h-5" />
                {isSaving ? 'Saving...' : 'Save & Finish Later'}
              </button>

              {currentQuestion < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestion(prev => Math.min(questions.length - 1, prev + 1))}
                  disabled={!isAnswered}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-eucalyptus-600 to-eucalyptus-700 rounded-xl text-white font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all ml-auto"
                >
                  Next
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={!allAnswered || isSaving}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-eucalyptus-600 to-eucalyptus-700 rounded-xl text-white font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all ml-auto"
                >
                  <Heart className="w-5 h-5" />
                  {isSaving ? 'Submitting...' : 'Complete Assessment'}
                </button>
              )}
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-mist-600">
              Take your time. There are no right or wrong answers.
            </p>
            <p className="text-xs text-mist-500 mt-2">
              Your responses are private and encrypted.
            </p>
          </div>
        </div>
      </div>
    </ToolAccessWrapper>
  );
}
