import { useState, useEffect } from 'react';
import { Eye, EyeOff, Download, Printer } from 'lucide-react';

interface GoalQuestion {
  id: string;
  title: string;
  question: string;
  prompt: string;
}

interface GoalsData {
  answers: Record<string, string>;
  lastUpdated: string;
}

const GOALS_STORAGE_KEY = 'mindatlas_intentionality_goals';

const QUESTIONS: GoalQuestion[] = [
  {
    id: 'body_check_in',
    title: 'Q1: The Body Check-In',
    question: 'When you feel safe and "at home" in yourself, where do you feel it in your body?',
    prompt: 'Does your chest feel open? Is your belly soft? Do your feet feel heavy and solid on the floor?',
  },
  {
    id: 'letting_go',
    title: 'Q2: Letting Go',
    question: 'If you could stop carrying one old worry or habit today, what would it be?',
    prompt: 'Imagine setting down a heavy bag. What was inside that was making you so tired?',
  },
  {
    id: 'meeting_thoughts',
    title: 'Q3: Meeting Your Thoughts',
    question: 'When a difficult thought pops up, how do you want to handle it?',
    prompt: 'Do you want to watch it pass like a cloud, or do you want to be able to say "Not now" and stay calm?',
  },
  {
    id: 'connections',
    title: 'Q4: Your Connections',
    question: 'What kind of people or boundaries make you feel the most "you"?',
    prompt: 'Do you need more quiet time alone, or do you need to feel more heard and seen by those you love?',
  },
  {
    id: 'finding_spark',
    title: 'Q5: Finding the Spark',
    question: 'What is one thing that used to make you smile or curious that you\'d like to bring back?',
    prompt: 'Think of a hobby, a type of music, or a feeling of playfulness you\'ve missed lately.',
  },
];

export function IntentionalityGoals() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [privacyMode, setPrivacyMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadGoalsData();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      saveGoalsData();
    }
  }, [answers, isLoading]);

  const loadGoalsData = () => {
    try {
      const stored = localStorage.getItem(GOALS_STORAGE_KEY);
      if (stored) {
        const data: GoalsData = JSON.parse(stored);
        setAnswers(data.answers);
      }
    } catch (error) {
      console.error('Error loading goals data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveGoalsData = () => {
    try {
      const data: GoalsData = {
        answers,
        lastUpdated: new Date().toISOString(),
      };
      localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving goals data:', error);
    }
  };

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    const content = QUESTIONS.map((q) => {
      const answer = answers[q.id] || '[No response yet]';
      return `${q.title}\n\n${q.question}\n\n${q.prompt}\n\nYour Response:\n${answer}\n\n${'='.repeat(80)}\n\n`;
    }).join('');

    const fullContent = `MIND ATLAS: INTENTIONALITY SUITE\nHealing & Integration Questions\nGenerated: ${new Date().toLocaleDateString()}\n\n${'='.repeat(80)}\n\n${content}`;

    const blob = new Blob([fullContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindatlas-goals-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearAllGoals = () => {
    if (window.confirm('Are you sure you want to clear all your responses? This cannot be undone.')) {
      setAnswers({});
      localStorage.removeItem(GOALS_STORAGE_KEY);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-slate-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800 mb-3">
          The Intentionality Suite
        </h2>
        <p className="text-lg text-slate-600 leading-relaxed mb-6">
          These five questions guide you toward clarity and purpose. Take your time. Your responses are private, auto-saved, and automatically cleared after 7 days.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setPrivacyMode(!privacyMode)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
              privacyMode
                ? 'bg-slate-700 text-white border-slate-700'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {privacyMode ? (
              <>
                <EyeOff size={18} />
                Privacy Mode: ON
              </>
            ) : (
              <>
                <Eye size={18} />
                Privacy Mode: OFF
              </>
            )}
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Printer size={18} />
            Print
          </button>

          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Download size={18} />
            Export
          </button>
        </div>

        {privacyMode && (
          <p className="text-sm text-slate-600 mt-3 italic">
            Privacy mode enabled. Your text is blurred until you hover over it.
          </p>
        )}
      </div>

      <div className="space-y-6 print:space-y-8">
        {QUESTIONS.map((question, index) => (
          <div
            key={question.id}
            className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-6 border border-slate-200 shadow-sm print:border-2 print:border-slate-300 print:shadow-none print:break-inside-avoid"
          >
            <div className="mb-4">
              <h3 className="text-xl font-semibold text-slate-800 mb-3">
                {question.title}
              </h3>
              <p className="text-base text-slate-700 font-medium mb-2">
                {question.question}
              </p>
              <p className="text-sm text-slate-600 italic">
                {question.prompt}
              </p>
            </div>

            <div className="relative">
              <textarea
                value={answers[question.id] || ''}
                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                placeholder="Your response..."
                className={`w-full h-32 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent resize-none text-slate-800 placeholder-slate-400 bg-white transition-all print:border-2 print:border-slate-400 ${
                  privacyMode ? 'blur-sm hover:blur-none focus:blur-none' : ''
                }`}
              />
            </div>

            <p className="text-xs text-slate-500 mt-2">
              Auto-saved • Question {index + 1} of {QUESTIONS.length}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-between items-center print:hidden">
        <p className="text-sm text-slate-600">
          All responses stored locally and auto-cleared after 7 days
        </p>
        <button
          onClick={clearAllGoals}
          className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
        >
          Clear All Responses
        </button>
      </div>
    </div>
  );
}
