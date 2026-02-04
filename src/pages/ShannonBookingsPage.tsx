import { useEffect, useState } from 'react';
import { Calendar, Clock, Video, Plus, Shield, Award, Lock, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { BackButton } from '../components/BackButton';
import { LoginPromptModal } from '../components/LoginPromptModal';
import { PaywallModal } from '../components/PaywallModal';
import { checkMembershipStatus } from '../lib/accessControl';

interface ShannonBookingsPageProps {
  onNavigate: (page: string) => void;
}

interface Booking {
  id: string;
  name: string;
  email: string;
  booking_date: string;
  booking_time: string;
  day_of_week: string;
  notes: string;
  status: string;
  created_at: string;
  zoom_link?: string;
}

export function ShannonBookingsPage({ onNavigate }: ShannonBookingsPageProps) {
  const { user, profile } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [daysUntilNextCredit, setDaysUntilNextCredit] = useState<number | null>(null);
  const [consent, setConsent] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [hasMembership, setHasMembership] = useState(false);
  const [membershipType, setMembershipType] = useState<'weekly_membership' | 'program_15week' | null>(null);

  useEffect(() => {
    loadBookings();
    checkPremiumStatus();
    checkUserMembership();
    if (user && profile) {
      setName(profile.full_name || '');
      setEmail(user.email || '');
    }
  }, [user, profile]);

  const checkUserMembership = async () => {
    if (!user) return;

    const membershipStatus = await checkMembershipStatus(user.id);
    setHasMembership(membershipStatus.hasActiveMembership);
    setMembershipType(membershipStatus.membershipType);
  };

  const checkPremiumStatus = async () => {
    if (!user) return;

    try {
      const { data: userProfile } = await supabase
        .from('profiles')
        .select('subscription_tier')
        .eq('id', user.id)
        .maybeSingle();

      if (userProfile?.subscription_tier === 'premium') {
        setIsPremiumUser(true);
      }
    } catch (error) {
      setIsPremiumUser(false);
    }
  };

  const loadBookings = async () => {
    try {
      const { data, error } = await supabase
        .from('shannon_bookings')
        .select('*')
        .order('booking_date', { ascending: true });

      if (error) throw error;

      const formattedBookings = (data || []).map(booking => ({
        ...booking,
        scheduled_at: `${booking.booking_date}T${booking.booking_time}`
      }));

      setBookings(formattedBookings);

      if (isPremiumUser && user && formattedBookings.length > 0) {
        const userBookings = formattedBookings.filter(b => b.email === user.email);
        const lastBooking = userBookings
          .filter(b => b.status === 'confirmed')
          .sort((a, b) => new Date(b.booking_date).getTime() - new Date(a.booking_date).getTime())[0];

        if (lastBooking) {
          const lastBookingDate = new Date(lastBooking.booking_date);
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
    if (!name || !email) return;

    if (!user) {
      setShowLoginPrompt(true);
      return;
    }

    if (!consent) {
      alert('Please confirm that you have read and agree to the consent information.');
      return;
    }

    setSubmitting(true);
    try {
      const selectedDateObj = new Date(`${selectedDate}T${selectedTime}`);
      const dayOfWeek = selectedDateObj.toLocaleDateString('en-US', { weekday: 'long' });

      const { error } = await supabase.from('shannon_bookings').insert({
        name,
        email,
        booking_date: selectedDate,
        booking_time: `${selectedTime}:00`,
        day_of_week: dayOfWeek,
        notes,
        status: 'confirmed',
      });

      if (error) throw error;

      await loadBookings();
      setShowBookingForm(false);
      setSelectedDate('');
      setSelectedTime('');
      setNotes('');
      alert('Session booked successfully! You will receive a confirmation email shortly.');
    } catch (error) {
      alert('Failed to book session. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const upcomingBookings = bookings.filter(
    (b) => user && b.email === user.email && new Date(`${b.booking_date}T${b.booking_time}`) >= new Date() && b.status === 'confirmed'
  );

  const pastBookings = bookings.filter(
    (b) => user && b.email === user.email && (new Date(`${b.booking_date}T${b.booking_time}`) < new Date() || b.status !== 'confirmed')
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

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4">
            <User className="w-12 h-12 text-eucalyptus-600" strokeWidth={1.5} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">1:1 Sessions with Shannon</h1>
          <p className="text-gray-600">
            Mental Health Nurse & Psychedelic Researcher
          </p>
        </div>

        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Your Integration Sessions</h2>
            <p className="text-gray-600">
              Book personalised sessions with experienced integration support.
            </p>
          </div>
          <button
            onClick={() => {
              if (!user) {
                setShowLoginPrompt(true);
                return;
              }
              setShowBookingForm(!showBookingForm);
            }}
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
                <p className="font-medium text-forest-900 text-sm">AHPRA Registered Nurse</p>
                <p className="text-xs text-mist-700">Fully qualified mental health professional</p>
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
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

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

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                {hasMembership ? (
                  <div className="bg-eucalyptus-100 border border-eucalyptus-300 rounded-lg p-3 mb-3">
                    <p className="text-eucalyptus-900 font-semibold">
                      ✓ {membershipType === 'program_15week' ? '15-Week Program' : 'Weekly'} Member Price: $140 AUD
                    </p>
                    <p className="text-eucalyptus-700 text-sm">
                      Your membership unlocks discounted rates for 1:1 sessions
                    </p>
                  </div>
                ) : (
                  <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 mb-3">
                    <p className="text-amber-900 font-semibold">
                      One-Time Session: $165 AUD
                    </p>
                    <p className="text-amber-700 text-sm mb-2">
                      Save $25 per session with a Weekly or 15-Week Membership
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowPaywall(true)}
                      className="w-full bg-teal-600 text-white py-2 px-4 rounded-lg hover:bg-teal-700 transition-colors text-sm font-medium"
                    >
                      View Membership Options
                    </button>
                  </div>
                )}
                <label className="flex items-start cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-1 mr-3 h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                    required
                  />
                  <span className="text-sm text-gray-700 leading-relaxed">
                    I confirm that I have read and understand the session information above.
                    I understand that verbal consent will be obtained at the start of each session, and I can withdraw consent at any time.
                    I will receive session details and pre-session information via email at <strong>{email}</strong>.
                  </span>
                </label>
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
                          {new Date(`${booking.booking_date}T${booking.booking_time}`).toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </div>
                        <div className="flex items-center text-gray-600 text-sm mb-2">
                          <Clock className="mr-2" size={16} />
                          {new Date(`${booking.booking_date}T${booking.booking_time}`).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                          })}{' '}
                          (60 minutes)
                        </div>
                        {booking.notes && (
                          <p className="text-sm text-gray-600 mt-2">
                            <span className="font-medium">Notes:</span> {booking.notes}
                          </p>
                        )}
                      </div>
                      {booking.zoom_link ? (
                        <a
                          href={booking.zoom_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center bg-eucalyptus-600 hover:bg-eucalyptus-700 text-white px-4 py-2 rounded-md text-sm transition-colors"
                        >
                          <Video size={16} className="mr-2" />
                          Join Zoom Meeting
                        </a>
                      ) : (
                        <div className="inline-flex items-center bg-gray-400 text-white px-4 py-2 rounded-md text-sm cursor-not-allowed" title="Zoom link will be sent via email">
                          <Video size={16} className="mr-2" />
                          Link Sent via Email
                        </div>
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
                      {new Date(`${booking.booking_date}T${booking.booking_time}`).toLocaleDateString('en-US', {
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

          {upcomingBookings.length === 0 && pastBookings.length === 0 && !showBookingForm && (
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

      <LoginPromptModal
        isOpen={showLoginPrompt}
        onClose={() => setShowLoginPrompt(false)}
        pageName="shannon-bookings"
      />

      <PaywallModal
        isOpen={showPaywall}
        onClose={() => setShowPaywall(false)}
        title="Unlock Member Pricing"
        description="Save $25 per 1:1 session with a Weekly or 15-Week membership, plus get access to all interactive tools and challenges."
        featureName="one_on_one_sessions"
      />
    </div>
  );
}
