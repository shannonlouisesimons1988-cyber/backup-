import { useState, useEffect } from 'react';
import { Send, MessageSquare, Clock, CheckCircle, Archive, User } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { BackButton } from '../components/BackButton';
import { EmergencyHelp } from '../components/EmergencyHelp';
import { trackEvent } from '../lib/analytics';

interface MessageFacilitatorPageProps {
  onNavigate: (page: string) => void;
}

interface FacilitatorMessage {
  id: string;
  facilitator_id: string;
  message: string;
  response: string | null;
  status: 'pending' | 'responded' | 'archived';
  consent_to_share: boolean;
  created_at: string;
  responded_at: string | null;
}

interface Facilitator {
  id: string;
  name: string;
  email: string;
}

export function MessageFacilitatorPage({ onNavigate }: MessageFacilitatorPageProps) {
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [selectedFacilitator, setSelectedFacilitator] = useState('');
  const [consentToShare, setConsentToShare] = useState(false);
  const [messages, setMessages] = useState<FacilitatorMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'responded'>('all');

  const facilitators: Facilitator[] = [
    { id: 'shannon', name: 'Shannon', email: 'shannonlouisesimons@gmail.com' },
    { id: 'steph', name: 'Steph', email: 'steph@mindatlas.com' }
  ];

  useEffect(() => {
    if (user) {
      fetchMessages();
    }
  }, [user]);

  const fetchMessages = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('facilitator_messages')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const countWords = (text: string): number => {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  };

  const wordCount = countWords(message);
  const isOverWordLimit = wordCount > 1000;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !message.trim() || !selectedFacilitator || isOverWordLimit) return;

    try {
      setSubmitting(true);

      const selectedFacilitatorData = facilitators.find(f => f.id === selectedFacilitator);

      const { error } = await supabase
        .from('facilitator_messages')
        .insert({
          user_id: user.id,
          facilitator_id: selectedFacilitator,
          message: message.trim(),
          consent_to_share: consentToShare,
          status: 'pending',
        });

      if (error) throw error;

      trackEvent('facilitator_message_sent', {
        facilitator: selectedFacilitator,
        message_word_count: wordCount,
        consent_to_share: consentToShare,
      });

      setMessage('');
      setSelectedFacilitator('');
      setConsentToShare(false);
      await fetchMessages();
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="text-amber-500" size={18} />;
      case 'responded':
        return <CheckCircle className="text-green-600" size={18} />;
      case 'archived':
        return <Archive className="text-gray-400" size={18} />;
      default:
        return null;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pending Response';
      case 'responded':
        return 'Responded';
      case 'archived':
        return 'Archived';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 24) {
      return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
    }

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) {
      return `${diffInDays} ${diffInDays === 1 ? 'day' : 'days'} ago`;
    }

    return date.toLocaleDateString('en-AU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredMessages = messages.filter(msg => {
    if (filterStatus === 'all') return true;
    return msg.status === filterStatus;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <BackButton onNavigate={onNavigate} />
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto"></div>
            <p className="mt-4 text-slate-600">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-b from-eucalyptus-50/30 via-white to-sand-50/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <BackButton onNavigate={onNavigate} />

          <div className="text-center mb-12">
            <MessageSquare className="w-16 h-16 text-eucalyptus-600 mx-auto mb-4" strokeWidth={1.5} />
            <h1 className="text-4xl md:text-5xl font-serif font-medium text-forest-900 mb-4">
              Message Your Facilitator
            </h1>
            <p className="text-xl text-mist-700 max-w-2xl mx-auto leading-relaxed">
              Reach out to Shannon or Steph whenever you need support. We're here to walk alongside you.
            </p>
          </div>

          <div className="bg-amber-50/80 border-l-4 border-amber-500 p-6 mb-8 rounded-r-lg">
            <p className="text-sm text-amber-900 leading-relaxed">
              <strong>A gentle reminder:</strong> This messaging service is not for crisis support.
              If you're experiencing a crisis or need immediate help, please reach out to emergency services or call Lifeline on 13 11 14.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-sand-200">
            <h2 className="text-2xl font-serif font-medium text-forest-900 mb-6">
              Send a Message
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="facilitator" className="block text-sm font-medium text-forest-800 mb-2">
                  Select Facilitator
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-mist-400" size={20} strokeWidth={1.5} />
                  <select
                    id="facilitator"
                    value={selectedFacilitator}
                    onChange={(e) => setSelectedFacilitator(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-sand-300 rounded-xl focus:ring-2 focus:ring-eucalyptus-400 focus:border-transparent transition-all bg-white appearance-none cursor-pointer"
                    required
                  >
                    <option value="">Choose a facilitator...</option>
                    {facilitators.map(fac => (
                      <option key={fac.id} value={fac.id}>{fac.name}</option>
                    ))}
                  </select>
                </div>
                <p className="mt-2 text-sm text-mist-600">
                  Your message will be sent to {selectedFacilitator ? facilitators.find(f => f.id === selectedFacilitator)?.name : 'your chosen facilitator'}.
                </p>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-forest-800 mb-2">
                  Your Message
                </label>
                <textarea
                  id="message"
                  rows={8}
                  className={`w-full px-4 py-3 border ${isOverWordLimit ? 'border-red-400' : 'border-sand-300'} rounded-xl focus:ring-2 focus:ring-eucalyptus-400 focus:border-transparent resize-none transition-all`}
                  placeholder="Share what's on your mind, ask questions about your integration journey, or let us know how you're doing. There's no rush—take all the space you need."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
                <p className={`mt-2 text-sm ${isOverWordLimit ? 'text-red-600 font-medium' : 'text-mist-600'}`}>
                  {wordCount} / 1000 words {isOverWordLimit && '(Please reduce your message length)'}
                </p>
              </div>

              <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-xl p-4">
                <label className="flex items-start cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentToShare}
                    onChange={(e) => setConsentToShare(e.target.checked)}
                    className="mt-1 mr-3 h-4 w-4 text-eucalyptus-600 focus:ring-eucalyptus-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-forest-900 leading-relaxed">
                    I consent to share this message with my clinic or retreat provider if relevant to my care.
                    This is optional and won't affect your ability to send the message.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting || !message.trim() || !selectedFacilitator || isOverWordLimit}
                className="w-full bg-eucalyptus-600 text-white py-4 rounded-xl hover:bg-eucalyptus-700 transition-all font-medium shadow-sm hover:shadow-md disabled:bg-mist-300 disabled:cursor-not-allowed flex items-center justify-center text-lg"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Sending your message...
                  </>
                ) : (
                  <>
                    <Send className="mr-2" size={20} strokeWidth={2} />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 border border-sand-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h2 className="text-2xl font-serif font-medium text-forest-900">
              Your Messages
            </h2>
            <div className="flex space-x-2">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterStatus === 'all'
                    ? 'bg-eucalyptus-600 text-white'
                    : 'bg-sand-100 text-forest-800 hover:bg-sand-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterStatus('pending')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterStatus === 'pending'
                    ? 'bg-eucalyptus-600 text-white'
                    : 'bg-sand-100 text-forest-800 hover:bg-sand-200'
                }`}
              >
                Pending
              </button>
              <button
                onClick={() => setFilterStatus('responded')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterStatus === 'responded'
                    ? 'bg-eucalyptus-600 text-white'
                    : 'bg-sand-100 text-forest-800 hover:bg-sand-200'
                }`}
              >
                Responded
              </button>
            </div>
          </div>

          {filteredMessages.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-mist-400 mx-auto mb-3" strokeWidth={1.5} />
              <p className="text-mist-600">
                {filterStatus === 'all'
                  ? 'No messages yet. When you are ready, send your first message above.'
                  : `No ${filterStatus} messages.`}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredMessages.map((msg) => {
                const facilitatorName = facilitators.find(f => f.id === msg.facilitator_id)?.name || 'Facilitator';
                return (
                  <div
                    key={msg.id}
                    className="border border-sand-200 rounded-xl p-6 hover:shadow-md transition-shadow bg-gradient-to-br from-white to-eucalyptus-50/10"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(msg.status)}
                        <span className="text-sm font-medium text-forest-800">
                          {getStatusText(msg.status)}
                        </span>
                        <span className="text-sm text-mist-600">•</span>
                        <span className="text-sm text-mist-600">To: {facilitatorName}</span>
                      </div>
                      <span className="text-sm text-mist-500">
                        {formatDate(msg.created_at)}
                      </span>
                    </div>

                    <div className="mb-4">
                      <p className="text-sm font-medium text-mist-600 mb-2">Your message:</p>
                      <p className="text-forest-900 whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                    </div>

                    {msg.response && (
                      <div className="bg-eucalyptus-50 border-l-4 border-eucalyptus-500 p-4 rounded-r-lg">
                        <p className="text-sm font-medium text-eucalyptus-900 mb-2">
                          {facilitatorName}'s response:
                        </p>
                        <p className="text-eucalyptus-900 whitespace-pre-wrap leading-relaxed">{msg.response}</p>
                        {msg.responded_at && (
                          <p className="text-xs text-eucalyptus-700 mt-2">
                            Responded {formatDate(msg.responded_at)}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        </div>
      </div>
      <EmergencyHelp />
    </>
  );
}
