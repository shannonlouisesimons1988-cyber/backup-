import { useEffect, useState } from 'react';
import { Calendar, Clock, Video, Plus, Shield, Award, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Booking } from '../lib/supabase';
import { BackButton } from '../components/BackButton';
import { trackEvent, trackConversion } from '../lib/analytics';

interface BookingsPageProps {
  onNavigate: (page: string) => void;
}

export function BookingsPage({ onNavigate }: BookingsPageProps) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [daysUntilNextCredit, setDaysUntilNextCredit] = useState<number | null>(null);

  useEffect(() => {
    loadBookings();
    checkPremiumStatus();

    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const bookingType = urlParams.get('type');

    if (success === 'true' && bookingType === 'one_on_one') {
      trackEvent('booking_completed', {
        booking_type: 'one_on_one',
      });
      trackConversion('booking_conversion', {
        value: 100,
        currency: 'USD',
      });
      window.history.replaceState({}, '', '/bookings');
    }
  }, [user]);

  const checkPremiumStatus = async () => {
    if (!user) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('subscription_tier')
        .eq('id', user.id)
        .maybeSingle();

      if (profile?.subscription_tier === 'premium') {
        setIsPremiumUser(true);
      }
    } catch (error) {
      setIsPremiumUser(false);
    }
  };

  const loadBookings = async () => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('session_type', '1on1')
        .order('scheduled_at', { ascending: true });

      if (error) throw error;
      setBookings(data || []);

      if (isPremiumUser && data && data.length > 0) {
        const lastBooking = data
          .filter(b => b.status === 'scheduled' || b.status === 'completed')
          .sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime())[0];

        if (lastBooking) {
          const lastBookingDate = new Date(lastBooking.scheduled_at);
          const today = new Date();
          const diffTime = today.getTime() - lastBookingDate.getTime();
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays < 28) {
            setDaysUntilNextCredit(28 - diffDays);
          } else {
            setDaysUntilNextCredit(null);
          }
        }
      }
    } catch (error) {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBookSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(true);
    try {
      const scheduledAt = new Date(`${selectedDate}T${selectedTime}`).toISOString();

      const { error } = await supabase.from('bookings').insert({
        user_id: user.id,
        session_type: '1on1',
        scheduled_at: scheduledAt,
        duration_minutes: 60,
        status: 'scheduled',
        notes,
      });

      if (error) throw error;

      await loadBookings();
      setShowBookingForm(false);
      setSelectedDate('');
      setSelectedTime('');
      setNotes('');
    } catch (error) {
      alert('Failed to book session. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const upcomingBookings = bookings.filter(
    (b) => new Date(b.scheduled_at) >= new Date() && b.status === 'scheduled'
  );
  const pastBookings = bookings.filter(
    (b) => new Date(b.scheduled_at) < new Date() || b.status !== 'scheduled'
  );

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="bg-stone-50 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <BackButton onNavigate={onNavigate} />
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">1:1 Integration Sessions</h1>
            <p className="text-gray-600">
              Book personalised sessions with experienced integration coaches.
            </p>
          </div>
          <button
            onClick={() => setShowBookingForm(!showBookingForm)}
            disabled={isPremiumUser && daysUntilNextCredit !== null}
            className="bg-green-700 text-white px-4 py-2 rounded-md hover:bg-green-800 transition-colors flex items-center disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Plus size={20} className="mr-2" />
            {isPremiumUser && daysUntilNextCredit !== null
              ? `Next credit in ${daysUntilNextCredit} days`
              : 'Claim My Space'}
          </button>
        </div>

        {isPremiumUser && daysUntilNextCredit !== null && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <p className="text-sm text-gray-700">
              <strong>Premium Member:</strong> Your next 1:1 session credit will be available in <strong>{daysUntilNextCredit} days</strong>.
              Premium members receive one 1:1 session credit per 28-day cycle.
            </p>
          </div>
        )}

        <div className="bg-gradient-to-br from-eucalyptus-50 to-teal-50 rounded-xl p-6 mb-8 border border-eucalyptus-200">
          <h3 className="font-serif text-lg font-medium text-forest-900 mb-4 flex items-center gap-2">
            <Shield className="text-eucalyptus-700" size={20} />
            Safe & Regulated
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="flex items-start gap-3">
              <Award className="text-eucalyptus-700 flex-shrink-0 mt-1" size={18} />
              <div>
                <p className="font-medium text-forest-900 text-sm">AHPRA Registered Nurses</p>
                <p className="text-xs text-mist-700">Fully qualified mental health professionals</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="text-eucalyptus-700 flex-shrink-0 mt-1" size={18} />
              <div>
                <p className="font-medium text-forest-900 text-sm">Trauma-Informed Framework</p>
                <p className="text-xs text-mist-700">Evidence-based integration approaches</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Lock className="text-eucalyptus-700 flex-shrink-0 mt-1" size={18} />
              <div>
                <p className="font-medium text-forest-900 text-sm">Secure Data Encryption</p>
                <p className="text-xs text-mist-700">Your privacy is our priority</p>
              </div>
            </div>
          </div>
        </div>

        {showBookingForm && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Book a New Session</h2>
            <form onSubmit={handleBookSession} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    id="date"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-1">
                    Time
                  </label>
                  <input
                    id="time"
                    type="time"
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="What would you like to focus on in this session?"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-green-700 text-white px-6 py-2 rounded-md hover:bg-green-800 transition-colors disabled:bg-gray-400"
                >
                  {submitting ? 'Securing Your Space...' : 'Claim My Space'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBookingForm(false)}
                  className="bg-gray-200 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <h3 className="font-semibold text-gray-900 mb-2 text-sm">About Integration Sessions</h3>
          <p className="text-gray-700 text-sm leading-relaxed">
            Our 60-minute integration sessions provide personalised support to help you process
            experiences, identify insights, and create actionable integration plans. Sessions are
            conducted via Zoom with experienced coaches trained in psychedelic integration.
          </p>
        </div>

        <div className="space-y-6">
          {upcomingBookings.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Upcoming Sessions</h2>
              <div className="space-y-3">
                {upcomingBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="bg-white rounded-lg shadow-sm border border-gray-200 p-5"
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div className="mb-3 md:mb-0">
                        <div className="flex items-center text-gray-900 font-medium mb-2">
                          <Calendar className="mr-2 text-blue-700" size={18} />
                          {new Date(booking.scheduled_at).toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </div>
                        <div className="flex items-center text-gray-600 text-sm mb-2">
                          <Clock className="mr-2" size={16} />
                          {new Date(booking.scheduled_at).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                          })}{' '}
                          ({booking.duration_minutes} minutes)
                        </div>
                        {booking.notes && (
                          <p className="text-sm text-gray-600 mt-2">
                            <span className="font-medium">Notes:</span> {booking.notes}
                          </p>
                        )}
                      </div>
                      {booking.zoom_link && (
                        <a
                          href={booking.zoom_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center bg-blue-700 text-white px-4 py-2 rounded-md hover:bg-blue-800 transition-colors text-sm"
                        >
                          <Video size={16} className="mr-2" />
                          Join Session
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pastBookings.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Past Sessions</h2>
              <div className="space-y-3">
                {pastBookings.slice(0, 5).map((booking) => (
                  <div
                    key={booking.id}
                    className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 opacity-75"
                  >
                    <div className="flex items-center text-gray-700 text-sm">
                      <Calendar className="mr-2 text-gray-500" size={16} />
                      {new Date(booking.scheduled_at).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                      <span className="mx-2">•</span>
                      <span className="capitalize">{booking.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {bookings.length === 0 && !showBookingForm && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <Calendar className="mx-auto text-gray-400 mb-4" size={48} />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Sessions Booked Yet</h3>
              <p className="text-gray-600 mb-4">
                Start your integration journey by booking your first session.
              </p>
              <button
                onClick={() => setShowBookingForm(true)}
                className="bg-green-700 text-white px-6 py-2 rounded-md hover:bg-green-800 transition-colors"
              >
                Begin My Journey
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
