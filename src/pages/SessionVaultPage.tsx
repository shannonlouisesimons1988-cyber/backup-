import { useState, useEffect } from 'react';
import { Shield, CheckCircle2, Circle, Heart, AlertCircle, Target } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { IntentionalityGoals } from '../components/IntentionalityGoals';

interface SessionVaultPageProps {
  onNavigate: (page: string) => void;
}

interface ChecklistItem {
  id: string;
  label: string;
  category: 'tech' | 'comfort' | 'environment';
  completed: boolean;
}

interface VaultData {
  checklist: ChecklistItem[];
  memoryBox: string;
  lastUpdated: string;
}

const STORAGE_KEY = 'mindatlas_session_vault';
const EXPIRY_DAYS = 7;

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: 'headphones', label: 'Headphones ready', category: 'tech', completed: false },
  { id: 'music', label: 'Offline music downloaded', category: 'tech', completed: false },
  { id: 'battery', label: 'Device battery check', category: 'tech', completed: false },
  { id: 'dnd', label: 'Phone on Do Not Disturb', category: 'tech', completed: false },
  { id: 'comforter', label: 'Comfortable blanket/comforter', category: 'comfort', completed: false },
  { id: 'eyemask', label: 'Eye mask available', category: 'comfort', completed: false },
  { id: 'snacks', label: 'Post-session snacks prepared', category: 'comfort', completed: false },
  { id: 'space', label: 'Space is calm and tidy', category: 'environment', completed: false },
];

export function SessionVaultPage({ onNavigate }: SessionVaultPageProps) {
  const [activeTab, setActiveTab] = useState<'prep' | 'goals'>('prep');
  const [checklist, setChecklist] = useState<ChecklistItem[]>(DEFAULT_CHECKLIST);
  const [memoryBox, setMemoryBox] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadVaultData();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      saveVaultData();
    }
  }, [checklist, memoryBox, isLoading]);

  const loadVaultData = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data: VaultData = JSON.parse(stored);
        const lastUpdated = new Date(data.lastUpdated);
        const now = new Date();
        const daysDiff = (now.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60 * 24);

        if (daysDiff < EXPIRY_DAYS) {
          setChecklist(data.checklist);
          setMemoryBox(data.memoryBox);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch (error) {
      console.error('Error loading vault data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveVaultData = () => {
    try {
      const data: VaultData = {
        checklist,
        memoryBox,
        lastUpdated: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving vault data:', error);
    }
  };

  const toggleItem = (id: string) => {
    setChecklist(prev =>
      prev.map(item =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const clearVault = () => {
    if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      setChecklist(DEFAULT_CHECKLIST);
      setMemoryBox('');
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const completedCount = checklist.filter(item => item.completed).length;
  const totalCount = checklist.length;
  const progressPercentage = (completedCount / totalCount) * 100;

  const techItems = checklist.filter(item => item.category === 'tech');
  const comfortItems = checklist.filter(item => item.category === 'comfort');
  const environmentItems = checklist.filter(item => item.category === 'environment');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-stone-50 flex items-center justify-center">
        <div className="text-slate-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-stone-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <BackButton onNavigate={onNavigate} />

        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-teal-100 rounded-full mb-6">
            <Shield className="text-teal-700" size={32} />
          </div>
          <h1 className="text-4xl font-bold text-slate-800 mb-4">
            Session Vault
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            Your private preparation space. Everything stays on your device and auto-clears after 7 days.
          </p>
        </div>

        <div className="bg-teal-50 border-l-4 border-teal-500 p-6 rounded-r-lg mb-8 flex items-start">
          <Heart className="text-teal-600 mr-4 flex-shrink-0 mt-1" size={24} />
          <div>
            <p className="text-teal-900 font-medium mb-1">You are safe. Preparation is the first step of the journey.</p>
            <p className="text-sm text-teal-800">Take your time. There's no rush, and every small step matters.</p>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex gap-2 border-b border-slate-200">
            <button
              onClick={() => setActiveTab('prep')}
              className={`px-6 py-3 font-medium transition-colors relative ${
                activeTab === 'prep'
                  ? 'text-teal-700'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <Shield size={20} />
                Quick Prep Guide
              </div>
              {activeTab === 'prep' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-600"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('goals')}
              className={`px-6 py-3 font-medium transition-colors relative ${
                activeTab === 'goals'
                  ? 'text-teal-700'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <Target size={20} />
                Goals
              </div>
              {activeTab === 'goals' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-600"></div>
              )}
            </button>
          </div>
        </div>

        {activeTab === 'prep' && (
          <>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-slate-800">Preparation Progress</h2>
            <span className="text-sm text-slate-600">{completedCount} of {totalCount}</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-teal-500 to-teal-600 h-full transition-all duration-500 ease-out rounded-full"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-2">Progress is tracked without pressure. Complete what feels right for you.</p>
        </div>

        <div className="space-y-6 mb-8">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <div className="w-2 h-2 rounded-full bg-blue-500 mr-3"></div>
              Technology
            </h3>
            <div className="space-y-3">
              {techItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  className="w-full flex items-center p-3 rounded-lg hover:bg-slate-50 transition-colors group"
                >
                  {item.completed ? (
                    <CheckCircle2 className="text-teal-600 mr-3 flex-shrink-0" size={24} />
                  ) : (
                    <Circle className="text-slate-300 group-hover:text-slate-400 mr-3 flex-shrink-0" size={24} />
                  )}
                  <span className={`text-left ${item.completed ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <div className="w-2 h-2 rounded-full bg-amber-500 mr-3"></div>
              Comfort
            </h3>
            <div className="space-y-3">
              {comfortItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  className="w-full flex items-center p-3 rounded-lg hover:bg-slate-50 transition-colors group"
                >
                  {item.completed ? (
                    <CheckCircle2 className="text-teal-600 mr-3 flex-shrink-0" size={24} />
                  ) : (
                    <Circle className="text-slate-300 group-hover:text-slate-400 mr-3 flex-shrink-0" size={24} />
                  )}
                  <span className={`text-left ${item.completed ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <div className="w-2 h-2 rounded-full bg-green-500 mr-3"></div>
              Environment
            </h3>
            <div className="space-y-3">
              {environmentItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  className="w-full flex items-center p-3 rounded-lg hover:bg-slate-50 transition-colors group"
                >
                  {item.completed ? (
                    <CheckCircle2 className="text-teal-600 mr-3 flex-shrink-0" size={24} />
                  ) : (
                    <Circle className="text-slate-300 group-hover:text-slate-400 mr-3 flex-shrink-0" size={24} />
                  )}
                  <span className={`text-left ${item.completed ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-2">The Memory Box</h3>
          <p className="text-sm text-slate-600 mb-4">
            A safe space to write down thoughts, questions, or reminders you want to remember later. This is just for you.
          </p>
          <textarea
            value={memoryBox}
            onChange={(e) => setMemoryBox(e.target.value)}
            placeholder="Write your thoughts here... They'll be kept private and secure on your device."
            className="w-full h-40 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none text-slate-800 placeholder-slate-400"
          />
          <p className="text-xs text-slate-500 mt-2">
            Auto-saved. All data stays on your device and will be automatically cleared after 7 days.
          </p>
        </div>

        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg mb-6">
          <div className="flex items-start">
            <AlertCircle className="text-amber-600 mr-3 flex-shrink-0 mt-0.5" size={20} />
            <div className="text-sm text-amber-900">
              <p className="font-medium mb-1">Privacy & Data Security</p>
              <p>All your data is stored locally on your device only. Nothing is sent to any server. Your information automatically clears after 7 days for your safety and privacy.</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={clearVault}
            className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Clear All Data
          </button>
        </div>
          </>
        )}

        {activeTab === 'goals' && (
          <IntentionalityGoals />
        )}
      </div>
    </div>
  );
}
