import { useEffect, useState } from 'react';
import { FileText, Calendar, Filter } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, IntegrationJournalEntry } from '../lib/supabase';
import { BackButton } from '../components/BackButton';

interface IntegrationCardsPageProps {
  onNavigate: (page: string) => void;
}

export function IntegrationCardsPage({ onNavigate }: IntegrationCardsPageProps) {
  const { user } = useAuth();
  const [entries, setEntries] = useState<IntegrationJournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFramework, setSelectedFramework] = useState<string>('all');

  const frameworks = ['ACE', 'ACT', 'IFS', 'Somatic', 'Multi-Framework'];

  useEffect(() => {
    loadEntries();
  }, [user]);

  const loadEntries = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('integration_journal_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setEntries(data || []);
    } catch (error) {
      console.error('Error loading entries:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEntries = selectedFramework === 'all'
    ? entries
    : entries.filter(entry => entry.framework === selectedFramework);

  const groupedEntries = filteredEntries.reduce((acc, entry) => {
    if (!acc[entry.framework]) {
      acc[entry.framework] = [];
    }
    acc[entry.framework].push(entry);
    return acc;
  }, {} as Record<string, IntegrationJournalEntry[]>);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center text-mist-600">Loading your reflections...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <FileText className="w-16 h-16 text-mist-400 mx-auto mb-4" />
            <h2 className="text-2xl font-serif font-medium text-forest-900 mb-3">
              Sign in to view your reflections
            </h2>
            <p className="text-mist-600">
              Your integration journal entries will appear here once you sign in.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-serif font-light text-forest-900 mb-4 text-center">
            Your Integration Journal
          </h1>
          <p className="text-lg text-mist-700 text-center max-w-2xl mx-auto">
            A space to revisit your reflections and track your integration journey across different frameworks.
          </p>
        </div>

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-mist-600" />
            <span className="text-sm font-medium text-forest-900">Filter by framework:</span>
          </div>
          <div className="flex gap-2 flex-wrap justify-end">
            <button
              onClick={() => setSelectedFramework('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedFramework === 'all'
                  ? 'bg-eucalyptus-600 text-white'
                  : 'bg-white text-mist-700 hover:bg-sand-50 border border-sand-200'
              }`}
            >
              All
            </button>
            {frameworks.map(framework => (
              <button
                key={framework}
                onClick={() => setSelectedFramework(framework)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedFramework === framework
                    ? 'bg-eucalyptus-600 text-white'
                    : 'bg-white text-mist-700 hover:bg-sand-50 border border-sand-200'
                }`}
              >
                {framework}
              </button>
            ))}
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-16 h-16 text-mist-400 mx-auto mb-4" />
            <h2 className="text-2xl font-serif font-medium text-forest-900 mb-3">
              No reflections yet
            </h2>
            <p className="text-mist-600 mb-6">
              {selectedFramework === 'all'
                ? 'Start your integration journey by answering prompts in the reflection pages.'
                : `No reflections found for the ${selectedFramework} framework.`}
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedEntries).map(([framework, frameworkEntries]) => (
              <div key={framework} className="bg-white rounded-2xl shadow-sm border border-sand-200 overflow-hidden">
                <div className="bg-gradient-to-r from-eucalyptus-50 to-sand-50 px-6 py-4 border-b border-sand-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-serif font-medium text-forest-900">
                      {framework} Framework
                    </h2>
                    <span className="text-sm text-mist-600">
                      {frameworkEntries.length} {frameworkEntries.length === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  {frameworkEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="border-l-4 border-eucalyptus-400 pl-6 py-4 bg-gradient-to-r from-eucalyptus-50/50 to-transparent rounded-r"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {entry.prompt_number && (
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-eucalyptus-100 text-eucalyptus-800 text-xs font-semibold">
                              {entry.prompt_number}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-mist-600">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>
                            Updated {new Date(entry.updated_at).toLocaleDateString('en-US', {
                              month: 'long',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>
                      <p className="text-forest-900 font-medium mb-3">
                        {entry.prompt_text}
                      </p>
                      <div className="bg-white rounded-lg p-4 border border-sand-200">
                        <p className="text-mist-700 leading-relaxed whitespace-pre-wrap">
                          {entry.response}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
