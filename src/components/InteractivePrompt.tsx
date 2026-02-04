import { useState, useEffect } from 'react';
import { Save, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface InteractivePromptProps {
  framework: 'ACE' | 'ACT' | 'IFS' | 'Somatic' | 'Multi-Framework' | 'Intention-Setting';
  promptText: string;
  promptNumber?: number;
  borderColor?: string;
  bgColor?: string;
  example?: string;
}

export function InteractivePrompt({
  framework,
  promptText,
  promptNumber,
  borderColor = 'border-eucalyptus-400',
  bgColor = 'bg-white',
  example,
}: InteractivePromptProps) {
  const { user } = useAuth();
  const [response, setResponse] = useState('');
  const [existingEntryId, setExistingEntryId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sharedWithFacilitator, setSharedWithFacilitator] = useState(false);

  useEffect(() => {
    if (user) {
      loadExistingResponse();
    } else {
      setIsLoading(false);
    }
  }, [user, framework, promptText]);

  const loadExistingResponse = async () => {
    try {
      const { data, error } = await supabase
        .from('integration_journal_entries')
        .select('*')
        .eq('user_id', user!.id)
        .eq('framework', framework)
        .eq('prompt_text', promptText)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setResponse(data.response);
        setExistingEntryId(data.id);
        setSharedWithFacilitator(data.shared_with_facilitator || false);
      }
    } catch (error) {
      console.error('Error loading response:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      alert('Please sign in to save your responses');
      return;
    }

    if (!response.trim()) {
      return;
    }

    setIsSaving(true);
    try {
      if (existingEntryId) {
        const { error } = await supabase
          .from('integration_journal_entries')
          .update({
            response,
            shared_with_facilitator: sharedWithFacilitator,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingEntryId);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('integration_journal_entries')
          .insert({
            user_id: user.id,
            framework,
            prompt_text: promptText,
            response,
            prompt_number: promptNumber,
            shared_with_facilitator: sharedWithFacilitator,
          })
          .select()
          .maybeSingle();

        if (error) throw error;
        if (data) {
          setExistingEntryId(data.id);
        }
      }

      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2000);
    } catch (error) {
      console.error('Error saving response:', error);
      alert('Failed to save response. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className={`border-l-4 ${borderColor} pl-6 py-3 ${bgColor} rounded-r`}>
        {promptNumber && (
          <p className="text-sm font-semibold text-forest-900 mb-1">{promptNumber}.</p>
        )}
        <p className="text-mist-700">{promptText}</p>
        {example && (
          <p className="text-sm text-mist-600 italic mb-3 pl-4 border-l-2 border-sand-300 mt-3">
            Example: {example}
          </p>
        )}
        <div className="mt-3 text-sm text-mist-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className={`border-l-4 ${borderColor} pl-6 py-3 ${bgColor} rounded-r`}>
      {promptNumber && (
        <p className="text-sm font-semibold text-forest-900 mb-1">{promptNumber}.</p>
      )}
      <p className="text-mist-800 mb-3">{promptText}</p>
      {example && (
        <p className="text-sm text-mist-600 italic mb-3 pl-4 border-l-2 border-sand-300">
          Example: {example}
        </p>
      )}
      <textarea
        value={response}
        onChange={(e) => setResponse(e.target.value)}
        onBlur={handleSave}
        placeholder={user ? "Write your reflection here..." : "Sign in to save your responses..."}
        disabled={!user}
        className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent text-forest-900 placeholder-mist-400 min-h-[100px] max-h-[60vh] resize-y disabled:bg-sand-50 disabled:cursor-not-allowed overflow-y-auto"
        style={{ WebkitOverflowScrolling: 'touch' }}
      />
      <div className="mt-3 space-y-2">
        {user && response.trim() && (
          <label className="flex items-center gap-2 text-sm text-mist-700 cursor-pointer group">
            <input
              type="checkbox"
              checked={sharedWithFacilitator}
              onChange={(e) => {
                setSharedWithFacilitator(e.target.checked);
                setTimeout(() => handleSave(), 100);
              }}
              className="w-4 h-4 text-eucalyptus-600 rounded focus:ring-eucalyptus-500 focus:ring-offset-0 cursor-pointer"
            />
            <span className="group-hover:text-eucalyptus-700 transition-colors">
              Share with my facilitator (optional)
            </span>
          </label>
        )}
        <div className="flex items-center justify-between">
          <div className="text-xs text-mist-500">
            {!user && 'Sign in to save your responses'}
            {user && !response.trim() && 'Your response will be saved automatically'}
            {user && response.trim() && existingEntryId && 'Auto-saved'}
          </div>
          {user && response.trim() && (
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-eucalyptus-700 hover:text-eucalyptus-800 transition-colors disabled:opacity-50"
            >
              {justSaved ? (
                <>
                  <Check size={14} />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Save size={14} />
                  <span>{isSaving ? 'Saving...' : 'Save'}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
