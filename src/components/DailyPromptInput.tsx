import { useState, useEffect } from 'react';
import { Save, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface DailyPromptInputProps {
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  category: 'Mind' | 'Body' | 'Spirit' | 'Relationships' | 'Nature' | 'Lifestyle' | 'Community';
  promptText: string;
  borderColor?: string;
  bgColor?: string;
}

export function DailyPromptInput({
  dayOfWeek,
  category,
  promptText,
  borderColor = 'border-eucalyptus-400',
  bgColor = 'bg-white/60',
}: DailyPromptInputProps) {
  const { user } = useAuth();
  const [response, setResponse] = useState('');
  const [existingEntryId, setExistingEntryId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadExistingResponse();
    } else {
      setIsLoading(false);
    }
  }, [user, dayOfWeek, promptText]);

  const loadExistingResponse = async () => {
    try {
      const { data, error } = await supabase
        .from('daily_prompt_responses')
        .select('*')
        .eq('user_id', user!.id)
        .eq('day_of_week', dayOfWeek)
        .eq('prompt_text', promptText)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setResponse(data.response);
        setExistingEntryId(data.id);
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
          .from('daily_prompt_responses')
          .update({
            response,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingEntryId);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('daily_prompt_responses')
          .insert({
            user_id: user.id,
            day_of_week: dayOfWeek,
            category,
            prompt_text: promptText,
            response,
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
      <div className={`border-l-4 ${borderColor} pl-6 py-3 ${bgColor} rounded-r-lg`}>
        <p className="text-mist-700 leading-relaxed">{promptText}</p>
        <div className="mt-3 text-sm text-mist-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className={`border-l-4 ${borderColor} pl-6 py-3 ${bgColor} rounded-r-lg`}>
      <p className="text-mist-700 leading-relaxed mb-3">{promptText}</p>
      <textarea
        value={response}
        onChange={(e) => setResponse(e.target.value)}
        onBlur={handleSave}
        placeholder={user ? "Write your reflection here..." : "Sign in to save your responses..."}
        disabled={!user}
        className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent text-forest-900 placeholder-mist-400 min-h-[80px] max-h-[60vh] resize-y disabled:bg-sand-50 disabled:cursor-not-allowed overflow-y-auto"
        style={{ WebkitOverflowScrolling: 'touch' }}
      />
      <div className="flex items-center justify-between mt-2">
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
  );
}
