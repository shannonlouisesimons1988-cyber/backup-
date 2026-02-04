import { useState, useEffect, useRef } from 'react';
import { User, Calendar, Video, CheckCircle, Clock, Mail, Heart, Shield, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { redirectToCheckout } from '../lib/stripe';
import { BackButton } from '../components/BackButton';
import { LoginPromptModal } from '../components/LoginPromptModal';
import { PaywallModal } from '../components/PaywallModal';
import { checkMembershipStatus } from '../lib/accessControl';
import { trackEvent } from '../lib/analytics';
import { StephImage, ShannonImage } from '../data/facilitatorImages';

interface Booking {
  id: string;
  name: string;
  email: string;
  booking_date: string;
  booking_time: string;
  day_of_week: string;
  status: string;
}

interface TimeSlot {
  date: string;
  time: string;
  dayOfWeek: string;
  available: boolean;
}

interface OneOnOneSessionsPageProps {
  onNavigate: (page: string) => void;
}

export function OneOnOneSessionsPage({ onNavigate }: OneOnOneSessionsPageProps) {
  const { user, profile } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [bookingForm, setBookingForm] = useState({ name: '', email: '', notes: '', consent: false });
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [selectedFacilitator, setSelectedFacilitator] = useState<'steph' | 'shannon' | 'any' | null>(null);
  const bookingSectionRef = useRef<HTMLDivElement>(null);
  const [stephImageError, setStephImageError] = useState(false);
  const [shannonImageError, setShannonImageError] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [hasMembership, setHasMembership] = useState(false);
  const [membershipType, setMembershipType] = useState<'weekly_membership' | 'program_15week' | null>(null);

  useEffect(() => {
    loadBookings();
  }, []);

  useEffect(() => {
    generateAvailableSlots();
  }, [bookings]);

  useEffect(() => {
    if (user) {
      checkUserMembership();
      if (profile) {
        setBookingForm(prev => ({
          ...prev,
          name: profile.full_name || '',
          email: user.email || ''
        }));
      }
    }
  }, [user, profile]);

  const checkUserMembership = async () => {
    if (!user) return;

    const membershipStatus = await checkMembershipStatus(user.id);
    setHasMembership(membershipStatus.hasActiveMembership);
    setMembershipType(membershipStatus.membershipType);
  };

  const loadBookings = async () => {
    try {
      const { data, error } = await supabase
        .from('one_on_one_bookings')
        .select('*')
        .eq('status', 'confirmed')
        .gte('booking_date', new Date().toISOString().split('T')[0]);

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateAvailableSlots = () => {
    const slots: TimeSlot[] = [];
    const today = new Date();
    const daysToGenerate = 21;

    for (let i = 0; i < daysToGenerate; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'long' });
      const dateStr = date.toISOString().split('T')[0];

      let times: string[] = [];

      if (dayOfWeek === 'Friday') {
        times = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
      } else if (dayOfWeek === 'Saturday') {
        times = ['11:00', '12:00', '13:00', '14:00', '15:30'];
      } else {
        times = ['18:00', '19:00', '20:00'];
      }

      times.forEach(time => {
        const isBooked = bookings.some(
          b => b.booking_date === dateStr && b.booking_time === `${time}:00`
        );

        slots.push({
          date: dateStr,
          time: time,
          dayOfWeek: dayOfWeek,
          available: !isBooked
        });
      });
    }

    setAvailableSlots(slots.filter(s => s.available));
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;

    if (!user) {
      setShowLoginPrompt(true);
      return;
    }

    if (!bookingForm.consent) {
      alert('Please confirm that you have read and agree to the consent information.');
      return;
    }

    setBookingStatus('submitting');

    trackEvent('booking_started', {
      booking_type: 'one_on_one',
      booking_date: selectedSlot.date,
      booking_time: selectedSlot.time,
      day_of_week: selectedSlot.dayOfWeek,
      has_membership: hasMembership,
      membership_type: membershipType,
    });

    try {
      // Calculate correct pricing based on membership
      let amount = 16500; // Default: $165 AUD
      if (hasMembership) {
        amount = 14000; // Member price: $140 AUD
      }

      await redirectToCheckout({
        type: 'purchase',
        email: bookingForm.email,
        metadata: {
          purchaseType: 'one_on_one',
          amount: amount,
          name: bookingForm.name,
          booking_date: selectedSlot.date,
          booking_time: selectedSlot.time,
          day_of_week: selectedSlot.dayOfWeek,
          notes: bookingForm.notes,
          membership_type: membershipType || 'none',
        },
        successUrl: `${window.location.origin}/bookings?success=true&type=one_on_one`,
        cancelUrl: `${window.location.origin}/one-on-one-sessions`,
      });
    } catch (error) {
      console.error('Error creating booking:', error);
      setBookingStatus('error');
      trackEvent('booking_failed', {
        booking_type: 'one_on_one',
        booking_date: selectedSlot.date,
        booking_time: selectedSlot.time,
        reason: 'checkout_error',
      });
      setTimeout(() => {
        setBookingStatus('idle');
      }, 3000);
    }
  };

  const handleFacilitatorSelect = (facilitator: 'steph' | 'shannon' | 'any') => {
    if (!user) {
      setShowLoginPrompt(true);
      return;
    }
    setSelectedFacilitator(facilitator);
    setTimeout(() => {
      bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const groupSlotsByDate = () => {
    const grouped: { [key: string]: TimeSlot[] } = {};
    availableSlots.forEach(slot => {
      if (!grouped[slot.date]) {
        grouped[slot.date] = [];
      }
      grouped[slot.date].push(slot);
    });
    return grouped;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20 flex items-center justify-center">
        <div className="text-center text-mist-600">Loading...</div>
      </div>
    );
  }

  const groupedSlots = groupSlotsByDate();

  return (
    <>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .fade-in {
          animation: fadeIn 0.5s ease-in;
        }
      `}</style>
      <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20 relative overflow-hidden">
        <div className="relative overflow-hidden bg-forest-900 mb-16">
          <div
            className="absolute inset-0 bg-cover bg-center bg-fixed"
            style={{
              backgroundImage: 'url(https://images.pexels.com/photos/1770809/pexels-photo-1770809.jpeg?auto=compress&cs=tinysrgb&w=1920)',
              zIndex: 0
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-forest-900/60 via-forest-900/70 to-forest-900/80"></div>
          </div>

          <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24 fade-in">
            <div className="text-center">
              <Heart className="w-12 h-12 text-eucalyptus-300 mx-auto mb-8 drop-shadow-lg" strokeWidth={1.5} />
              <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-light text-white mb-10 leading-tight tracking-tight drop-shadow-lg">
                1:1 Integration Sessions
              </h1>
              <div className="h-px w-24 bg-gradient-to-r from-transparent via-white/50 to-transparent mx-auto mb-10"></div>
              <p className="text-xl text-white/95 max-w-3xl mx-auto leading-relaxed drop-shadow">
                Personalised support with experienced integration specialists to help you make sense
                of your experiences and translate insights into meaningful life changes.
              </p>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <BackButton onNavigate={onNavigate} />

          <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50 mb-16">
            <h2 className="font-serif text-3xl font-medium text-forest-900 mb-6">
              What is Integration Coaching?
            </h2>
            <p className="text-mist-700 text-lg leading-relaxed mb-6">
              Integration coaching provides one-on-one support for processing and applying insights
              from psychedelic experiences. Our trained integration specialists help you navigate
              challenging experiences, develop practical strategies for change, and maintain
              connection with your insights over time.
            </p>
            <p className="text-mist-700 text-lg leading-relaxed">
              Sessions are personalised to your unique needs, whether you're preparing for an
              upcoming experience, processing a recent journey, or working on long-term integration
              goals.
            </p>
          </div>

          {/* Facilitator Selection Module */}
          <div className="mb-16">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl md:text-4xl font-medium text-forest-900 mb-4">
                Choose Your Facilitator
              </h2>
              <p className="text-lg text-mist-700 max-w-3xl mx-auto leading-relaxed">
                Select a facilitator to book your 1:1 integration session, or choose "First Available" for the quickest access.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {/* Steph Card */}
              <div className="bg-white rounded-2xl shadow-lg border border-sand-200 overflow-hidden hover:shadow-xl transition-shadow">
                <div className="p-8">
                  <div className="flex justify-center mb-6">
                    <div className="w-40 h-40 rounded-2xl overflow-hidden shadow-md bg-eucalyptus-100 flex items-center justify-center">
                      {!stephImageError ? (
                        <img
                          src={StephImage}
                          alt="Steph - Mental Health Nurse"
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={() => setStephImageError(true)}
                        />
                      ) : (
                        <User size={64} className="text-eucalyptus-600" strokeWidth={1.5} />
                      )}
                    </div>
                  </div>

                  <div className="text-center mb-4">
                    <h3 className="text-xl font-serif font-medium text-forest-900 mb-2">
                      Steph
                    </h3>
                    <p className="text-eucalyptus-700 font-medium text-sm">
                      Mental Health Nurse & Counselling Practitioner
                    </p>
                  </div>

                  <div className="text-mist-700 leading-relaxed text-sm mb-6 h-32 overflow-hidden">
                    <p>
                      With over 15 years of experience, Steph brings a deeply grounded, evidence-based approach with compassionate support.
                    </p>
                  </div>

                  <button
                    onClick={() => handleFacilitatorSelect('steph')}
                    className="w-full bg-eucalyptus-600 text-white py-3 px-6 rounded-xl hover:bg-eucalyptus-700 transition-all shadow-md font-medium flex items-center justify-center gap-2 hover:scale-105"
                  >
                    <Calendar size={20} strokeWidth={2} />
                    Book with Steph
                  </button>
                </div>
              </div>

              {/* Shannon Card */}
              <div className="bg-white rounded-2xl shadow-lg border border-sand-200 overflow-hidden hover:shadow-xl transition-shadow">
                <div className="p-8">
                  <div className="flex justify-center mb-6">
                    <div className="w-40 h-40 rounded-2xl overflow-hidden shadow-md bg-eucalyptus-100 flex items-center justify-center">
                      {!shannonImageError ? (
                        <img
                          src={ShannonImage}
                          alt="Shannon - Mental Health Nurse"
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={() => setShannonImageError(true)}
                        />
                      ) : (
                        <User size={64} className="text-eucalyptus-600" strokeWidth={1.5} />
                      )}
                    </div>
                  </div>

                  <div className="text-center mb-4">
                    <h3 className="text-xl font-serif font-medium text-forest-900 mb-2">
                      Shannon
                    </h3>
                    <p className="text-eucalyptus-700 font-medium text-sm">
                      Mental Health Nurse & Psychedelic Researcher
                    </p>
                  </div>

                  <div className="text-mist-700 leading-relaxed text-sm mb-6 h-32 overflow-hidden">
                    <p>
                      Four years at the forefront of KAP and research. Clinical yet deeply human—trauma-informed with wit and humour.
                    </p>
                  </div>

                  <button
                    onClick={() => handleFacilitatorSelect('shannon')}
                    className="w-full bg-eucalyptus-600 text-white py-3 px-6 rounded-xl hover:bg-eucalyptus-700 transition-all shadow-md font-medium flex items-center justify-center gap-2 hover:scale-105"
                  >
                    <Calendar size={20} strokeWidth={2} />
                    Book with Shannon
                  </button>
                </div>
              </div>

              {/* First Available Card */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl shadow-lg border-2 border-amber-300 overflow-hidden hover:shadow-xl transition-all hover:scale-[1.02]">
                <div className="p-8">
                  <div className="flex justify-center mb-6">
                    <div className="w-40 h-40 rounded-2xl bg-gradient-to-br from-amber-200 to-orange-200 flex items-center justify-center shadow-md">
                      <Zap className="text-amber-700" size={64} strokeWidth={1.5} />
                    </div>
                  </div>

                  <div className="text-center mb-4">
                    <h3 className="text-xl font-serif font-medium text-forest-900 mb-2">
                      First Available
                    </h3>
                    <p className="text-amber-700 font-bold text-sm uppercase tracking-wide">
                      Quickest Access
                    </p>
                  </div>

                  <div className="text-mist-700 leading-relaxed text-sm mb-6 h-32 flex items-center">
                    <p className="text-center">
                      View all available time slots from both facilitators and book the soonest session that works for you.
                    </p>
                  </div>

                  <button
                    onClick={() => handleFacilitatorSelect('any')}
                    className="w-full bg-gradient-to-r from-amber-600 to-orange-600 text-white py-3 px-6 rounded-xl hover:from-amber-700 hover:to-orange-700 transition-all shadow-md font-bold flex items-center justify-center gap-2 hover:scale-105"
                  >
                    <Zap size={20} strokeWidth={2} />
                    View All Slots
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-16">
            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-sand-200/50">
              <div className="flex items-center mb-6">
                <div className="bg-blue-100 w-14 h-14 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <User className="text-blue-700" size={28} strokeWidth={1.5} />
                </div>
                <h3 className="font-serif text-xl font-medium text-forest-900">
                  Personalised Support
                </h3>
              </div>
              <p className="text-mist-700 mb-4 leading-relaxed">
                Work one-on-one with a specialist who understands your unique context and goals.
              </p>
              <ul className="space-y-2 text-mist-700">
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Tailored guidance</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Individual attention</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Confidential space</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Custom strategies</span>
                </li>
              </ul>
            </div>

            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-sand-200/50">
              <div className="flex items-center mb-6">
                <div className="bg-green-100 w-14 h-14 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <CheckCircle className="text-green-700" size={28} strokeWidth={1.5} />
                </div>
                <h3 className="font-serif text-xl font-medium text-forest-900">
                  Experienced Practitioners
                </h3>
              </div>
              <p className="text-mist-700 mb-4 leading-relaxed">
                Our integration specialists are trained professionals with extensive experience.
              </p>
              <ul className="space-y-2 text-mist-700">
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Certified training</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Diverse backgrounds</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Evidence-based approaches</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Ongoing supervision</span>
                </li>
              </ul>
            </div>

            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-sand-200/50">
              <div className="flex items-center mb-6">
                <div className="bg-amber-100 w-14 h-14 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Calendar className="text-amber-700" size={28} strokeWidth={1.5} />
                </div>
                <h3 className="font-serif text-xl font-medium text-forest-900">
                  Flexible Scheduling
                </h3>
              </div>
              <p className="text-mist-700 mb-4 leading-relaxed">
                Book sessions at times that work for you, with both one-time and ongoing options.
              </p>
              <ul className="space-y-2 text-mist-700">
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Single sessions available</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Package options</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Multiple time zones</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Easy rescheduling</span>
                </li>
              </ul>
            </div>

            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-sand-200/50">
              <div className="flex items-center mb-6">
                <div className="bg-teal-100 w-14 h-14 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Video className="text-teal-700" size={28} strokeWidth={1.5} />
                </div>
                <h3 className="font-serif text-xl font-medium text-forest-900">
                  Virtual & In-Person
                </h3>
              </div>
              <p className="text-mist-700 mb-4 leading-relaxed">
                Connect via secure video calls or in-person sessions depending on location.
              </p>
              <ul className="space-y-2 text-mist-700">
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Secure video platform</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Phone options available</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>In-person where possible</span>
                </li>
                <li className="flex items-start">
                  <span className="text-eucalyptus-600 mr-2">•</span>
                  <span>Accessible from anywhere</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-50/80 to-orange-50/80 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-amber-200/50 mb-16">
            <div className="flex items-start gap-4 mb-4">
              <Shield className="text-amber-700 flex-shrink-0 mt-1" size={28} strokeWidth={1.5} />
              <div>
                <h3 className="font-serif text-2xl font-medium text-forest-900 mb-4">
                  Clinical Boundaries
                </h3>
                <p className="text-mist-800 text-lg leading-relaxed mb-4">
                  While our facilitators are registered Mental Health Nurses with extensive clinical training, the integration sessions offered through MindAtlas are provided as coaching and emotional support, not medical treatment or therapy.
                </p>
                <p className="text-mist-800 text-lg leading-relaxed mb-4">
                  These sessions do not constitute medical advice, psychiatric treatment, or psychotherapy. We do not prescribe medications, diagnose conditions, or facilitate access to controlled substances.
                </p>
                <p className="text-mist-800 text-lg leading-relaxed">
                  If you are experiencing a mental health crisis or require clinical intervention, please seek support from a licensed healthcare provider or emergency services.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-eucalyptus-50/80 to-sand-50/80 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-eucalyptus-200/50 mb-16">
            <h3 className="font-serif text-2xl font-medium text-forest-900 mb-8">
              What to Expect in Sessions
            </h3>
            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <h4 className="font-medium text-forest-900 mb-3 text-lg">Preparation Sessions</h4>
                <p className="text-mist-700 leading-relaxed">
                  Clarify intentions, address concerns, optimize set and setting, and develop a
                  personal safety plan.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-forest-900 mb-3 text-lg">Integration Sessions</h4>
                <p className="text-mist-700 leading-relaxed">
                  Process experiences, identify insights, develop action plans, and work through
                  challenges that arise.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-forest-900 mb-3 text-lg">Ongoing Support</h4>
                <p className="text-mist-700 leading-relaxed">
                  Maintain momentum, track progress, adjust strategies, and deepen integration over
                  time.
                </p>
              </div>
            </div>
          </div>

          {!selectedFacilitator && (
            <div ref={bookingSectionRef} className="bg-gradient-to-br from-blue-50/80 to-sky-50/80 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-blue-200/50 mb-16 text-center">
              <Calendar className="w-16 h-16 text-blue-600 mx-auto mb-6" strokeWidth={1.5} />
              <h3 className="font-serif text-2xl font-medium text-forest-900 mb-4">
                Ready to Book?
              </h3>
              <p className="text-mist-700 text-lg leading-relaxed max-w-2xl mx-auto">
                Please select a facilitator above to view available time slots and complete your booking.
              </p>
            </div>
          )}

          {selectedFacilitator && (
            <>
              <div ref={bookingSectionRef} className="bg-gradient-to-br from-blue-50/80 to-eucalyptus-50/80 backdrop-blur-sm rounded-2xl p-8 md:p-10 shadow-sm border border-blue-200/50 mb-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-serif text-2xl font-medium text-forest-900">
                    {selectedFacilitator === 'steph' ? 'Book with Steph' : selectedFacilitator === 'shannon' ? 'Book with Shannon' : 'Book Your Session - First Available'}
                  </h3>
                  <button
                    onClick={() => {
                      setSelectedFacilitator(null);
                      setSelectedSlot(null);
                    }}
                    className="text-mist-600 hover:text-forest-900 font-medium text-sm transition-colors"
                  >
                    Change Facilitator
                  </button>
                </div>
            <div className="flex items-start space-x-4 mb-4">
              <Clock className="text-blue-600 mt-1 flex-shrink-0" size={24} strokeWidth={1.5} />
              <div>
                <p className="font-medium text-forest-900 text-lg mb-3">Available Times</p>
                <ul className="text-mist-700 space-y-2">
                  <li>• Fridays: 10:00 AM - 4:00 PM</li>
                  <li>• Evenings (Mon-Sun): 6:00 PM - 9:00 PM</li>
                  <li>• Saturdays: 11:00 AM - 3:30 PM</li>
                </ul>
              </div>
            </div>
                <p className="text-mist-600 mt-4">
                  Each session is 60 minutes. Times shown are in AEST.
                </p>
              </div>

          <div className="bg-gradient-to-br from-blue-100/80 to-sky-100/80 backdrop-blur-sm rounded-2xl p-8 md:p-10 shadow-sm border border-blue-300/50 mb-16">
            <div className="flex items-start gap-4">
              <CheckCircle className="text-blue-700 flex-shrink-0 mt-1" size={28} strokeWidth={1.5} />
              <div>
                <h3 className="font-serif text-xl font-medium text-forest-900 mb-3">
                  Consent Process
                </h3>
                <p className="text-mist-800 leading-relaxed mb-3">
                  Verbal consent will be obtained at the start of each 1:1 integration session to ensure you understand the nature of the support provided and feel comfortable proceeding.
                </p>
                <p className="text-mist-800 leading-relaxed font-medium">
                  If consent is not provided, the session will be terminated respectfully, and no charges will apply for that session.
                </p>
              </div>
            </div>
          </div>

          {bookingStatus === 'success' && (
            <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-2xl p-6 mb-8">
              <p className="text-eucalyptus-800 font-medium">
                Booking confirmed! You'll receive a confirmation email shortly.
              </p>
            </div>
          )}

          {bookingStatus === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-8">
              <p className="text-red-800 font-medium">
                Failed to book session. Please try again or contact support.
              </p>
            </div>
          )}

          <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50 mb-8">
            <h3 className="font-serif text-2xl font-medium text-forest-900 mb-8">
              Available Time Slots
            </h3>

            {Object.keys(groupedSlots).length === 0 ? (
              <p className="text-mist-600 text-center py-12 text-lg">
                No available slots at the moment. Please check back later.
              </p>
            ) : (
              <div className="space-y-8">
                {Object.entries(groupedSlots).map(([date, slots]) => (
                  <div key={date} className="border-b border-sand-200 pb-8 last:border-0">
                    <h4 className="font-medium text-forest-900 mb-4 text-lg">
                      {formatDate(date)} ({slots[0].dayOfWeek})
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {slots.map((slot, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedSlot(slot)}
                          className={`px-4 py-3 rounded-xl font-medium transition-all ${
                            selectedSlot?.date === slot.date && selectedSlot?.time === slot.time
                              ? 'bg-eucalyptus-600 text-white shadow-md'
                              : 'bg-sand-100 text-forest-800 hover:bg-sand-200'
                          }`}
                        >
                          {formatTime(slot.time)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedSlot && (
            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
              <h3 className="font-serif text-2xl font-medium text-forest-900 mb-6">
                Complete Your Booking
              </h3>
              <div className="bg-gradient-to-br from-eucalyptus-50 to-blue-50 rounded-2xl p-6 mb-8 border border-eucalyptus-200">
                <p className="text-mist-700 mb-3">
                  <span className="font-medium text-forest-900">Selected:</span> {formatDate(selectedSlot.date)} at{' '}
                  {formatTime(selectedSlot.time)} ({selectedSlot.dayOfWeek})
                </p>
                {hasMembership ? (
                  <div className="bg-eucalyptus-100 border border-eucalyptus-300 rounded-lg p-4 mt-3">
                    <p className="text-eucalyptus-900 font-semibold text-lg">
                      ✓ {membershipType === 'program_15week' ? '15-Week Program' : 'Weekly'} Member Price: $140 AUD
                    </p>
                    <p className="text-eucalyptus-700 text-sm mt-1">
                      Your membership unlocks discounted rates for 1:1 sessions
                    </p>
                  </div>
                ) : (
                  <div className="bg-amber-50 border border-amber-300 rounded-lg p-4 mt-3">
                    <p className="text-amber-900 font-semibold text-lg">
                      One-Time Session: $165 AUD
                    </p>
                    <p className="text-amber-700 text-sm mt-2 mb-3">
                      Save $25 per session with a Weekly or 15-Week Membership
                    </p>
                    <button
                      onClick={() => setShowPaywall(true)}
                      className="w-full bg-teal-600 text-white py-2 px-4 rounded-lg hover:bg-teal-700 transition-colors text-sm font-medium"
                    >
                      View Membership Options
                    </button>
                  </div>
                )}
              </div>

              <form onSubmit={handleBooking} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-forest-800 mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-mist-400" size={20} strokeWidth={1.5} />
                    <input
                      type="text"
                      id="name"
                      required
                      value={bookingForm.name}
                      onChange={(e) => setBookingForm({ ...bookingForm, name: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 border border-sand-300 rounded-xl focus:ring-2 focus:ring-eucalyptus-400 focus:border-transparent transition-all bg-white"
                      placeholder="Enter your full name"
                      disabled={bookingStatus === 'submitting'}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-forest-800 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-mist-400" size={20} strokeWidth={1.5} />
                    <input
                      type="email"
                      id="email"
                      required
                      value={bookingForm.email}
                      onChange={(e) => setBookingForm({ ...bookingForm, email: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 border border-sand-300 rounded-xl focus:ring-2 focus:ring-eucalyptus-400 focus:border-transparent transition-all bg-white"
                      placeholder="Enter your email"
                      disabled={bookingStatus === 'submitting'}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="notes" className="block text-sm font-medium text-forest-800 mb-2">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    id="notes"
                    rows={4}
                    value={bookingForm.notes}
                    onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                    className="w-full px-4 py-3 border border-sand-300 rounded-xl focus:ring-2 focus:ring-eucalyptus-400 focus:border-transparent transition-all bg-white resize-none"
                    placeholder="Any specific topics or concerns you'd like to discuss?"
                    disabled={bookingStatus === 'submitting'}
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <label className="flex items-start cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bookingForm.consent}
                      onChange={(e) => setBookingForm({ ...bookingForm, consent: e.target.checked })}
                      className="mt-1 mr-3 h-4 w-4 text-eucalyptus-600 focus:ring-eucalyptus-500 border-gray-300 rounded"
                      required
                    />
                    <span className="text-sm text-forest-900 leading-relaxed">
                      I confirm that I have read and understand the session information above, including the consent process.
                      I understand that verbal consent will be obtained at the start of each session, and I can withdraw consent at any time.
                      I will receive session details and pre-session information via email at <strong>{bookingForm.email}</strong>.
                    </span>
                  </label>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    type="submit"
                    disabled={bookingStatus === 'submitting'}
                    className="flex-1 bg-eucalyptus-600 text-white py-4 px-6 rounded-xl hover:bg-eucalyptus-700 transition-all disabled:bg-mist-300 disabled:cursor-not-allowed font-medium shadow-sm hover:shadow-md"
                  >
                    {bookingStatus === 'submitting' ? 'Booking...' : 'Confirm Booking'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSlot(null)}
                    className="px-6 py-4 border border-sand-300 rounded-xl text-forest-800 hover:bg-sand-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
            </>
          )}
        </div>
      </div>
    </div>

    <LoginPromptModal
      isOpen={showLoginPrompt}
      onClose={() => setShowLoginPrompt(false)}
      pageName="one-on-one-sessions"
    />

    <PaywallModal
      isOpen={showPaywall}
      onClose={() => setShowPaywall(false)}
      title="Unlock Member Pricing"
      description="Save $25 per 1:1 session with a Weekly or 15-Week membership, plus get access to all interactive tools and challenges."
      featureName="one_on_one_sessions"
    />
    </>
  );
}
