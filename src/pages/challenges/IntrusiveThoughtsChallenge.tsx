import { Brain, Calendar, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';
import { BackButton } from '../../components/BackButton';
import { EmergencyHelp } from '../../components/EmergencyHelp';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';

interface IntrusiveThoughtsChallengeProps {
  onNavigate?: (page: string) => void;
}

export function IntrusiveThoughtsChallenge({ onNavigate }: IntrusiveThoughtsChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay, loading } = useChallengeProgress('intrusive-thoughts', 'Intrusive Thoughts Challenge');

  if (showChallenge) {
    return (
      <ChallengeAccessWrapper challengeId="intrusive-thoughts" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen">
        <EmergencyHelp />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <button
            onClick={() => setShowChallenge(false)}
            className="flex items-center text-slate-700 hover:text-slate-900 mb-8 transition-colors"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Overview
          </button>

          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              30-Day Intrusive Thoughts Challenge
            </h1>
            <p className="text-xl text-gray-700">
              Track your daily practices for managing intrusive thoughts
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mb-8">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold text-gray-900">Your Progress</h3>
              <span className="text-sm font-medium text-slate-700">
                {completedDays.size} of 30 Days Complete
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-slate-500 to-gray-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${(completedDays.size / 30) * 100}%` }}
              />
            </div>
          </div>

          <div className="space-y-4">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => (
              <div
                key={day}
                className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                  completedDays.has(day)
                    ? 'bg-green-50 border-green-300'
                    : 'bg-gray-50 border-gray-200 hover:border-slate-300'
                }`}
                onClick={() => toggleDay(day)}
              >
                <div className="flex items-center gap-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleDay(day);
                    }}
                    disabled={loading}
                    className="flex-shrink-0"
                  >
                    <CheckCircle2
                      size={24}
                      className={completedDays.has(day) ? 'text-green-600 fill-green-600' : 'text-gray-400'}
                    />
                  </button>
                  <div>
                    <h3 className="font-semibold text-gray-900">Day {day}</h3>
                    <p className="text-sm text-gray-600">30-Day Intrusive Thoughts Challenge</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      </ChallengeAccessWrapper>
    );
  }

  return (
    <ChallengeAccessWrapper challengeId="intrusive-thoughts" onNavigate={onNavigate}>
    <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen">
      <EmergencyHelp />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-slate-500 to-gray-500 rounded-full mb-6">
            <Brain className="text-white" size={40} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Managing Intrusive Thoughts Challenge
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            30 days of tools to help you work with intrusive thoughts without getting stuck in them
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">What This Challenge Offers</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Intrusive thoughts can feel overwhelming and frightening. This challenge teaches you how to relate to them differently — not by pushing them away, but by learning to let them pass without getting hooked.
            </p>
            <div className="space-y-3 mt-6">
              <div className="flex items-start">
                <CheckCircle2 className="text-slate-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Evidence-based techniques to defuse from thoughts</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-slate-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Tools to reduce the power intrusive thoughts have</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-slate-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Grounding practices for when thoughts feel intense</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-slate-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Skills to break rumination cycles</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-slate-100 to-gray-100 rounded-lg border border-slate-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-slate-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">30-Day Structure</h2>
            </div>
            <div className="bg-white rounded-lg p-6 mt-4">
              <h3 className="font-semibold text-gray-900 mb-3">What to Expect</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Week 1: Understanding intrusive thoughts</li>
                <li>• Week 2: Learning to defuse and distance from thoughts</li>
                <li>• Week 3: Building resilience against rumination</li>
                <li>• Week 4: Living with less mental clutter</li>
              </ul>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Who This Is For</h2>
            <div className="space-y-3 text-gray-700">
              <p>✓ Anyone struggling with intrusive or obsessive thoughts</p>
              <p>✓ People working through trauma-related thought patterns</p>
              <p>✓ Those dealing with anxiety or OCD symptoms</p>
              <p>✓ Anyone wanting less mental noise and more peace</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">What's Inside: A Sneak Peek</h2>
            <p className="text-gray-700 text-center mb-8 max-w-2xl mx-auto">
              Here's a preview of the first few days to give you a feel for the journey ahead:
            </p>
            <div className="space-y-4 max-w-3xl mx-auto">
              {Array.from({ length: 3 }, (_, i) => i + 1).map((day, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl p-6 border-2 border-slate-200 hover:border-slate-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                      <Brain className="text-slate-700" size={20} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-slate-700">Day {day}</span>
                        <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-700">
                          Practice {day}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm leading-relaxed">Evidence-based techniques to help you work with intrusive thoughts</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-center text-gray-700 mt-8 italic">
              ...and 27 more days of carefully designed practices to support your integration
            </p>
          </div>

          <div className="bg-gradient-to-r from-slate-600 to-gray-600 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Quiet the Noise?
            </h2>
            <p className="text-lg text-slate-50 mb-6">
              Start learning tools to work with intrusive thoughts effectively.
            </p>
            <button
              onClick={() => setShowChallenge(true)}
              className="bg-white text-slate-700 font-semibold px-8 py-3 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Start Challenge
            </button>
          </div>
        </div>
      </div>
    </div>
    </ChallengeAccessWrapper>
  );
}
