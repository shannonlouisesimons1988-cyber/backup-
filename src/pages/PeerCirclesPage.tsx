import { useEffect, useState, useRef } from 'react';
import { Users, Calendar, Clock, Video, UserCheck, Mail, User, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, PeerCircle } from '../lib/supabase';
import { BackButton } from '../components/BackButton';
import { EnrollmentSuccessModal } from '../components/EnrollmentSuccessModal';
import { AuthModal } from '../components/auth/AuthModal';
import { trackEvent, trackConversion } from '../lib/analytics';

interface CircleBooking {
  id: string;
  name: string;
  email: string;
  created_at: string;
  user_id?: string;
}

interface PeerGroup {
  id: string;
  name: string;
  description: string;
  day_of_week: string;
  time: string;
  max_capacity: number;
  current_enrollment: number;
  status: string;
}

interface PeerGroupEnrollment {
  id: string;
  group_id: string;
  user_id: string;
  enrollment_status: string;
  access_type: string;
  enrolled_at: string;
}

interface PeerCirclesPageProps {
  onNavigate: (page: string) => void;
}

export function PeerCirclesPage({ onNavigate }: PeerCirclesPageProps) {
  const { user } = useAuth();
  const [circles, setCircles] = useState<PeerCircle[]>([]);
  const [registeredCircles, setRegisteredCircles] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [peerGroups, setPeerGroups] = useState<PeerGroup[]>([]);
  const [myEnrollments, setMyEnrollments] = useState<PeerGroupEnrollment[]>([]);
  const [enrollingGroupId, setEnrollingGroupId] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successGroupName, setSuccessGroupName] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info' | 'warning'; message: string } | null>(null);
  const [thursdayBookings, setThursdayBookings] = useState<CircleBooking[]>([]);
  const [fridayBookings, setFridayBookings] = useState<CircleBooking[]>([]);
  const [thursdayForm, setThursdayForm] = useState({ name: '', email: '', consent: false });
  const [fridayForm, setFridayForm] = useState({ name: '', email: '', consent: false });
  const [thursdayStatus, setThursdayStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [fridayStatus, setFridayStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const peerGroupsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadCircles();
    loadThursdayBookings();
    loadFridayBookings();
    loadPeerGroups();
    if (user) {
      loadMyEnrollments();
      // Pre-fill forms with user data
      const userName = user.user_metadata?.full_name || '';
      const userEmail = user.email || '';
      setThursdayForm(prev => ({ ...prev, name: userName, email: userEmail }));
      setFridayForm(prev => ({ ...prev, name: userName, email: userEmail }));
    }

    const urlParams = new URLSearchParams(window.location.search);
    const enrollmentStatus = urlParams.get('enrollment');
    const groupId = urlParams.get('group');

    if (enrollmentStatus === 'success' && groupId) {
      setShowSuccessModal(true);
      loadPeerGroups();
      if (user) {
        loadMyEnrollments();
      }
      window.history.replaceState({}, '', '/peer-circles');
    } else if (enrollmentStatus === 'cancelled') {
      showToast('Payment was cancelled. Please try again if you wish to join.', 'error');
      window.history.replaceState({}, '', '/peer-circles');
    }
  }, [user]);

  const loadCircles = async () => {
    try {
      const [circlesRes, registrationsRes] = await Promise.all([
        supabase
          .from('peer_circles')
          .select('*')
          .in('status', ['open', 'full'])
          .gte('scheduled_at', new Date().toISOString())
          .order('scheduled_at', { ascending: true }),
        user
          ? supabase
              .from('circle_registrations')
              .select('circle_id')
              .eq('status', 'registered')
          : { data: [], error: null },
      ]);

      if (circlesRes.error) throw circlesRes.error;

      setCircles(circlesRes.data || []);
      setRegisteredCircles(
        new Set((registrationsRes.data || []).map((r) => r.circle_id))
      );
    } catch (error) {
      console.error('Error loading circles:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadThursdayBookings = async () => {
    try {
      const { data, error } = await supabase
        .from('thursday_circle_bookings')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) throw error;
      setThursdayBookings(data || []);
    } catch (error) {
      console.error('Error loading Thursday bookings:', error);
    }
  };

  const loadFridayBookings = async () => {
    try {
      const { data, error } = await supabase
        .from('friday_circle_bookings')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) throw error;
      setFridayBookings(data || []);
    } catch (error) {
      console.error('Error loading Friday bookings:', error);
    }
  };

  const loadPeerGroups = async () => {
    try {
      const { data, error } = await supabase
        .from('peer_groups')
        .select('*')
        .in('status', ['active', 'full'])
        .order('day_of_week', { ascending: true });

      if (error) throw error;
      setPeerGroups(data || []);
    } catch (error) {
      console.error('Error loading peer groups:', error);
    }
  };

  const loadMyEnrollments = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('peer_group_enrollments')
        .select('*')
        .eq('user_id', user.id)
        .eq('enrollment_status', 'enrolled');

      if (error) throw error;
      setMyEnrollments(data || []);
    } catch (error) {
      console.error('Error loading enrollments:', error);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const handleJoinNowClick = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    peerGroupsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleJoinGroup = async (groupId: string, groupName: string) => {
    if (!user) {
      showToast('Please create an account or sign in to join a peer group', 'info');
      setTimeout(() => {
        onNavigate('home');
      }, 1500);
      return;
    }

    setEnrollingGroupId(groupId);

    trackEvent('peer_circle_enrollment_started', {
      group_id: groupId,
      group_name: groupName,
    });

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        showToast('Please log in to continue', 'error');
        setEnrollingGroupId(null);
        trackEvent('peer_circle_enrollment_failed', {
          group_id: groupId,
          group_name: groupName,
          reason: 'no_session',
        });
        return;
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/peer-group-enrollment`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          groupId,
          returnUrl: window.location.origin + '/peer-circles',
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSuccessGroupName(groupName);
        setShowSuccessModal(true);
        loadPeerGroups();
        loadMyEnrollments();

        trackEvent('peer_circle_enrollment_completed', {
          group_id: groupId,
          group_name: groupName,
        });

        trackConversion('peer_circle_enrollment', {
          value: 0,
          currency: 'USD',
        });
      } else if (result.requires_payment && result.checkout_url) {
        trackEvent('peer_circle_checkout_initiated', {
          group_id: groupId,
          group_name: groupName,
        });
        window.location.href = result.checkout_url;
      } else if (result.error === 'group_full') {
        showToast('This group is full. Maximum 12 participants allowed.', 'error');
        loadPeerGroups();
        trackEvent('peer_circle_enrollment_failed', {
          group_id: groupId,
          group_name: groupName,
          reason: 'group_full',
        });
      } else if (result.error === 'already_enrolled') {
        showToast('You are already enrolled in this group', 'info');
        trackEvent('peer_circle_enrollment_failed', {
          group_id: groupId,
          group_name: groupName,
          reason: 'already_enrolled',
        });
      } else {
        showToast(result.message || 'Failed to join group. Please try again.', 'error');
        trackEvent('peer_circle_enrollment_failed', {
          group_id: groupId,
          group_name: groupName,
          reason: 'unknown_error',
          error_message: result.message,
        });
      }
    } catch (error) {
      console.error('Error joining group:', error);
      showToast('Network error. Please check your connection and try again.', 'error');
      trackEvent('peer_circle_enrollment_failed', {
        group_id: groupId,
        group_name: groupName,
        reason: 'network_error',
      });
    } finally {
      setEnrollingGroupId(null);
    }
  };

  const handleThursdayBooking = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setShowAuthModal(true);
      return;
    }

    if (!thursdayForm.consent) {
      showToast('Please confirm that you have read and agree to the consent information.', 'error');
      return;
    }

    if (thursdayBookings.length >= THURSDAY_MAX_CAPACITY) {
      showToast('We just reached capacity for this Thursday. Please select the following week.', 'error');
      return;
    }

    setThursdayStatus('submitting');

    try {
      const { error } = await supabase
        .from('thursday_circle_bookings')
        .insert({
          name: thursdayForm.name,
          email: thursdayForm.email,
          user_id: user?.id || null,
        })
        .select()
        .maybeSingle();

      if (error) {
        if (error.message.includes('full')) {
          showToast('We just reached capacity for this Thursday. Please select the following week.', 'error');
          loadThursdayBookings();
        } else {
          throw error;
        }
        setThursdayStatus('error');
        return;
      }

      setThursdayStatus('success');
      setThursdayForm({ name: '', email: '', consent: false });
      loadThursdayBookings();

      setTimeout(() => {
        setThursdayStatus('idle');
      }, 5000);
    } catch (error) {
      console.error('Error creating Thursday booking:', error);
      setThursdayStatus('error');
      setTimeout(() => {
        setThursdayStatus('idle');
      }, 3000);
    }
  };

  const handleFridayBooking = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setShowAuthModal(true);
      return;
    }

    if (!fridayForm.consent) {
      showToast('Please confirm that you have read and agree to the consent information.', 'error');
      return;
    }

    if (fridayBookings.length >= 12) {
      showToast('This circle is full. Please check back next week.', 'error');
      return;
    }

    setFridayStatus('submitting');

    try {
      const { error } = await supabase
        .from('friday_circle_bookings')
        .insert({
          name: fridayForm.name,
          email: fridayForm.email,
          user_id: user?.id || null,
        })
        .select()
        .maybeSingle();

      if (error) {
        if (error.message.includes('full')) {
          showToast('This circle is full. Maximum 12 participants allowed.', 'warning');
        } else {
          throw error;
        }
        setFridayStatus('error');
        return;
      }

      setFridayStatus('success');
      setFridayForm({ name: '', email: '', consent: false });
      loadFridayBookings();

      setTimeout(() => {
        setFridayStatus('idle');
      }, 5000);
    } catch (error) {
      console.error('Error creating Friday booking:', error);
      setFridayStatus('error');
      setTimeout(() => {
        setFridayStatus('idle');
      }, 3000);
    }
  };

  const handleRegister = async (circleId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase.from('circle_registrations').insert({
        circle_id: circleId,
        user_id: user.id,
        status: 'registered',
      });

      if (error) throw error;

      setRegisteredCircles(new Set([...registeredCircles, circleId]));
    } catch (error) {
      console.error('Error registering:', error);
      showToast('Failed to register. Please try again.', 'error');
    }
  };

  const handleUnregister = async (circleId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('circle_registrations')
        .update({ status: 'cancelled' })
        .eq('circle_id', circleId)
        .eq('user_id', user.id);

      if (error) throw error;

      const newRegistered = new Set(registeredCircles);
      newRegistered.delete(circleId);
      setRegisteredCircles(newRegistered);
    } catch (error) {
      console.error('Error unregistering:', error);
      showToast('Failed to unregister. Please try again.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20 flex items-center justify-center">
        <div className="text-center text-mist-600">Loading...</div>
      </div>
    );
  }

  const THURSDAY_MAX_CAPACITY = 12;
  const THURSDAY_MIN_THRESHOLD = 5;
  const thursdaySpotsRemaining = THURSDAY_MAX_CAPACITY - thursdayBookings.length;
  const thursdayIsFull = thursdaySpotsRemaining <= 0;
  const fridaySpotsRemaining = 12 - fridayBookings.length;
  const fridayIsFull = fridaySpotsRemaining <= 0;

  // Get user's bookings if logged in
  const userThursdayBookings = user
    ? thursdayBookings.filter(b => b.user_id === user.id || b.email === user.email)
    : [];
  const userFridayBookings = user
    ? fridayBookings.filter(b => b.user_id === user.id || b.email === user.email)
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute top-20 left-10 w-72 h-72 bg-eucalyptus-400 rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-sand-300 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-1/2 w-80 h-80 bg-amber-300 rounded-full blur-3xl"></div>
      </div>

      <div className="relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <BackButton onNavigate={onNavigate} />
          <div className="text-center mb-20">
            <div className="inline-flex items-center justify-center mb-8">
              <Users className="w-12 h-12 text-eucalyptus-600" strokeWidth={1.5} />
            </div>
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-light text-forest-900 mb-10 leading-tight tracking-tight">
              Peer Support Circles
            </h1>
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto mb-10"></div>
            <p className="text-xl text-mist-700 max-w-3xl mx-auto leading-relaxed mb-10">
              Join facilitated group sessions to share experiences and receive community support.
            </p>
            <button
              onClick={handleJoinNowClick}
              className="inline-flex items-center gap-2 px-10 py-5 bg-gradient-to-r from-eucalyptus-600 to-teal-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:from-eucalyptus-700 hover:to-teal-700 transition-all hover:scale-105 text-xl relative"
              style={{ display: 'inline-flex', zIndex: 50, visibility: 'visible', opacity: 1 }}
            >
              <Users size={24} strokeWidth={2} />
              JOIN NOW - THURSDAY 6PM
            </button>
            <p className="text-sm text-mist-600 mt-4">
              Note: Peer groups are a minimum of 5 participants and a maximum of 12 participants.
            </p>
          </div>

          {/* Peer Groups Section with Join Now Buttons */}
          <div ref={peerGroupsRef} className="mb-16">
            <div className="bg-gradient-to-br from-eucalyptus-50/80 to-sand-50/80 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-eucalyptus-200/50 mb-12 text-center">
              <h2 className="font-serif text-4xl font-semibold text-forest-900 mb-4">Join a Peer Circle</h2>
              <p className="text-lg text-mist-700 leading-relaxed max-w-2xl mx-auto mb-6">
                Ready to join a supportive community? Choose from our weekly circles below and experience the power of shared healing.
              </p>
              <div className="inline-flex items-center justify-center w-16 h-16 bg-eucalyptus-100 rounded-full">
                <Users className="text-eucalyptus-700" size={32} strokeWidth={1.5} />
              </div>
            </div>

            {peerGroups.length > 0 ? (
              <div className="grid gap-8">
                {peerGroups.map((group) => {
                  const spotsRemaining = group.max_capacity - group.current_enrollment;
                  const isFull = group.status === 'full' || spotsRemaining <= 0;
                  const isEnrolled = myEnrollments.some(e => e.group_id === group.id);
                  const isEnrolling = enrollingGroupId === group.id;

                  return (
                    <div
                      key={group.id}
                      className="bg-gradient-to-br from-white to-eucalyptus-50/30 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-md border border-eucalyptus-200/50 hover:shadow-lg transition-shadow"
                    >
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                        <div className="flex-1">
                          <h3 className="font-serif text-3xl font-medium text-forest-900 mb-4">
                            {group.name}
                          </h3>
                          <p className="text-mist-700 text-lg leading-relaxed mb-6">
                            {group.description}
                          </p>

                          <div className="space-y-3 mb-6">
                            <div className="flex items-center text-mist-700">
                              <Calendar className="mr-3 text-eucalyptus-600" size={22} strokeWidth={1.5} />
                              <span className="text-lg">Every {group.day_of_week}</span>
                            </div>
                            <div className="flex items-center text-mist-700">
                              <Clock className="mr-3 text-eucalyptus-600" size={22} strokeWidth={1.5} />
                              <span className="text-lg">{group.time}</span>
                            </div>
                            <div className="flex items-center text-mist-700">
                              <Users className="mr-3 text-eucalyptus-600" size={22} strokeWidth={1.5} />
                              {isFull ? (
                                <span className="text-red-600 font-semibold text-lg">Group Full (12/12)</span>
                              ) : (
                                <span className="text-eucalyptus-700 font-semibold text-lg">
                                  {spotsRemaining} {spotsRemaining === 1 ? 'spot' : 'spots'} remaining out of {group.max_capacity}
                                </span>
                              )}
                            </div>
                          </div>

                          {isEnrolled && (
                            <div className="flex items-center bg-eucalyptus-100 text-eucalyptus-800 px-5 py-4 rounded-xl border border-eucalyptus-300">
                              <UserCheck size={22} className="mr-2" strokeWidth={1.5} />
                              <span className="font-semibold text-lg">You're enrolled in this circle!</span>
                            </div>
                          )}
                        </div>

                        <div className="flex-shrink-0 md:ml-6">
                          {isEnrolled ? (
                            <div className="text-center bg-eucalyptus-50 px-6 py-4 rounded-xl border border-eucalyptus-200">
                              <div className="inline-flex items-center justify-center w-14 h-14 bg-eucalyptus-500 text-white rounded-full mb-2">
                                <UserCheck size={28} strokeWidth={2} />
                              </div>
                              <p className="text-sm text-eucalyptus-700 font-medium">Enrolled</p>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleJoinGroup(group.id, group.name)}
                              disabled={isEnrolling}
                              className={`px-10 py-5 rounded-xl font-bold shadow-md transition-all text-xl ${
                                isFull
                                  ? 'bg-amber-500 text-white hover:bg-amber-600 hover:shadow-xl'
                                  : isEnrolling
                                  ? 'bg-eucalyptus-400 text-white cursor-wait'
                                  : 'bg-eucalyptus-600 text-white hover:bg-eucalyptus-700 hover:shadow-xl hover:scale-105'
                              }`}
                              style={{ visibility: 'visible', opacity: 1, display: 'inline-block', zIndex: 50 }}
                            >
                              {isFull ? 'Group Full - Join Waitlist' : isEnrolling ? 'Joining...' : group.day_of_week === 'Thursday' ? 'JOIN NOW - THURSDAY 6PM' : 'Join Now'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-12 text-center shadow-sm border border-sand-200/50">
                <Users className="mx-auto text-mist-400 mb-4" size={48} strokeWidth={1.5} />
                <p className="text-mist-600 text-lg">Loading peer circles...</p>
              </div>
            )}
          </div>

          {/* Toast Notifications */}
          {toast && (
            <div className={`fixed top-4 right-4 z-50 max-w-md animate-slide-in ${
              toast.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
              toast.type === 'success' ? 'bg-eucalyptus-50 border-eucalyptus-200 text-eucalyptus-800' :
              'bg-blue-50 border-blue-200 text-blue-800'
            } border rounded-2xl p-4 shadow-lg`}>
              <div className="flex items-start gap-3">
                <AlertCircle size={20} strokeWidth={2} className="flex-shrink-0 mt-0.5" />
                <p className="font-medium text-sm">{toast.message}</p>
              </div>
            </div>
          )}

          {/* Enrollment Success Modal */}
          <EnrollmentSuccessModal
            isOpen={showSuccessModal}
            onClose={() => setShowSuccessModal(false)}
            groupName={successGroupName}
          />

          {/* About Section */}
          <div className="bg-gradient-to-br from-amber-50/80 to-sand-50/80 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-amber-200/50 mb-16">
            <h3 className="font-serif text-2xl font-medium text-forest-900 mb-4">About Peer Circles</h3>
            <p className="text-mist-700 text-lg leading-relaxed mb-6">
              Peer circles are welcoming, facilitated group sessions where you can connect with others on similar journeys.
              These confidential spaces offer you the opportunity to share your integration experiences, learn from others,
              and remember that you're not alone in this process. Each circle is carefully held by experienced facilitators
              trained in creating safe, compassionate spaces for authentic sharing.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start text-mist-700">
                <span className="text-amber-600 mr-3 text-xl">•</span>
                <span>All conversations held in complete confidence</span>
              </li>
              <li className="flex items-start text-mist-700">
                <span className="text-amber-600 mr-3 text-xl">•</span>
                <span>Non-judgmental, supportive environment where all experiences are honored</span>
              </li>
              <li className="flex items-start text-mist-700">
                <span className="text-amber-600 mr-3 text-xl">•</span>
                <span>Share as much or as little as feels comfortable for you</span>
              </li>
              <li className="flex items-start text-mist-700">
                <span className="text-amber-600 mr-3 text-xl">•</span>
                <span>Peer groups are a minimum of 5 participants and a maximum of 12 participants.</span>
              </li>
            </ul>
          </div>

          {/* Bottom CTA Section */}
          <div className="bg-gradient-to-br from-eucalyptus-600 to-teal-600 text-white rounded-3xl p-10 md:p-14 shadow-xl mb-16 text-center">
            <h3 className="font-serif text-3xl md:text-4xl font-semibold mb-4">
              Ready to Take the Next Step?
            </h3>
            <p className="text-xl text-eucalyptus-50 mb-8 max-w-2xl mx-auto leading-relaxed">
              Join Thursday evening sessions at 6 PM and experience the healing power of shared connection.
            </p>
            <button
              onClick={handleJoinNowClick}
              className="inline-flex items-center gap-3 px-10 py-5 bg-white text-eucalyptus-700 rounded-xl font-bold shadow-lg hover:shadow-xl hover:bg-eucalyptus-50 transition-all hover:scale-105 text-xl relative"
              style={{ display: 'inline-flex', zIndex: 50, visibility: 'visible', opacity: 1 }}
            >
              <Users size={24} strokeWidth={2} />
              JOIN NOW - THURSDAY 6PM
            </button>
            <p className="text-sm text-eucalyptus-100 mt-4">
              Note: Peer groups are a minimum of 5 participants and a maximum of 12 participants.
            </p>
          </div>

{/* Thursday Circle Section */}
          <div id="join-circles" className="mb-16">
            <h2 className="font-serif text-3xl font-medium text-forest-900 mb-8">Thursday Evening Circle</h2>

            <div className="bg-gradient-to-br from-blue-50/80 to-eucalyptus-50/80 backdrop-blur-sm rounded-2xl p-8 md:p-10 shadow-sm border border-blue-200/50 mb-8">
              <div className="mb-6">
                <p className="text-mist-700 text-lg leading-relaxed mb-6">
                  Join us for a gentle, supportive space to share your journey and connect with others
                  navigating similar experiences. This circle offers a structured yet flexible format,
                  allowing you to participate in whatever way feels right for you.
                </p>
              </div>

              <div className="flex items-start space-x-4 mb-6">
                <Clock className="text-blue-600 mt-1 flex-shrink-0" size={24} strokeWidth={1.5} />
                <div>
                  <p className="font-medium text-forest-900 text-lg mb-2">Schedule</p>
                  <p className="text-mist-700">Every Thursday at 6:00 PM AEST</p>
                  <p className="text-mist-700 mt-1">Sessions run for 60–80 minutes.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4 mb-6">
                <Users className="text-blue-600 mt-1 flex-shrink-0" size={24} strokeWidth={1.5} />
                <div>
                  <p className="font-medium text-forest-900 text-lg mb-2">Capacity</p>
                  {thursdayIsFull ? (
                    <p className="text-red-600 font-medium">Circle is full ({THURSDAY_MAX_CAPACITY}/{THURSDAY_MAX_CAPACITY})</p>
                  ) : (
                    <>
                      <p className="text-eucalyptus-700 font-medium">
                        {thursdaySpotsRemaining} {thursdaySpotsRemaining === 1 ? 'spot' : 'spots'} remaining out of {THURSDAY_MAX_CAPACITY}
                      </p>
                      <p className="text-mist-600 text-sm mt-1">
                        Note: Sessions require a minimum of {THURSDAY_MIN_THRESHOLD} participants to proceed.
                      </p>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <Video className="text-blue-600 mt-1 flex-shrink-0" size={24} strokeWidth={1.5} />
                <div>
                  <p className="font-medium text-forest-900 text-lg mb-2">Format</p>
                  <p className="text-mist-700">Online via Zoom (link sent after booking)</p>
                </div>
              </div>
            </div>

            {thursdayStatus === 'success' && (
              <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-2xl p-6 mb-8">
                <p className="text-eucalyptus-800 font-medium text-center">
                  Your spot in Thursday's circle has been reserved! You'll receive a confirmation email with the Zoom link shortly.
                </p>
              </div>
            )}

            {thursdayStatus === 'error' && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-8">
                <p className="text-red-800 font-medium text-center">
                  We weren't able to complete your booking. The circle may be full, or there was a technical issue. Please try again or contact us for support.
                </p>
              </div>
            )}

            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
              <h3 className="font-serif text-2xl font-medium text-forest-900 mb-6">
                Reserve Your Spot for Thursday
              </h3>
              {thursdayIsFull ? (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-8 mb-6 text-center">
                  <p className="text-red-800 font-medium text-lg mb-2">Thursday Circle is Currently Full</p>
                  <p className="text-red-700">We've reached capacity for this week's Thursday circle. Please check our Friday circle below, or return next week for new availability.</p>
                </div>
              ) : (
                <p className="text-mist-700 mb-8 leading-relaxed">
                  When you're ready, complete the form below to reserve your place in Thursday's circle.
                  We'll send you a confirmation email with all the details you need.
                </p>
              )}

              <form onSubmit={handleThursdayBooking} className="space-y-6">
                <div>
                  <label htmlFor="thursday-name" className="block text-sm font-medium text-forest-800 mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-mist-400" size={20} strokeWidth={1.5} />
                    <input
                      type="text"
                      id="thursday-name"
                      required
                      value={thursdayForm.name}
                      onChange={(e) => setThursdayForm({ ...thursdayForm, name: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 border border-sand-300 rounded-xl focus:ring-2 focus:ring-eucalyptus-400 focus:border-transparent transition-all bg-white disabled:bg-mist-50"
                      placeholder="Enter your full name"
                      disabled={thursdayStatus === 'submitting' || thursdayIsFull}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="thursday-email" className="block text-sm font-medium text-forest-800 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-mist-400" size={20} strokeWidth={1.5} />
                    <input
                      type="email"
                      id="thursday-email"
                      required
                      value={thursdayForm.email}
                      onChange={(e) => setThursdayForm({ ...thursdayForm, email: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 border border-sand-300 rounded-xl focus:ring-2 focus:ring-eucalyptus-400 focus:border-transparent transition-all bg-white disabled:bg-mist-50"
                      placeholder="Enter your email"
                      disabled={thursdayStatus === 'submitting' || thursdayIsFull}
                    />
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <label className="flex items-start cursor-pointer">
                    <input
                      type="checkbox"
                      checked={thursdayForm.consent}
                      onChange={(e) => setThursdayForm({ ...thursdayForm, consent: e.target.checked })}
                      className="mt-1 mr-3 h-4 w-4 text-eucalyptus-600 focus:ring-eucalyptus-500 border-gray-300 rounded"
                      required
                    />
                    <span className="text-sm text-forest-900 leading-relaxed">
                      I confirm that I have read and understand the circle information above.
                      I understand the confidential nature of peer circles and agree to respect the privacy of all participants.
                      I will receive session details via email at <strong>{thursdayForm.email}</strong>.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={thursdayStatus === 'submitting' || thursdayIsFull}
                  className={`w-full py-4 px-6 rounded-xl transition-all font-medium shadow-sm text-lg ${
                    thursdayIsFull
                      ? 'bg-mist-300 text-mist-600 cursor-not-allowed'
                      : 'bg-eucalyptus-600 text-white hover:bg-eucalyptus-700 hover:shadow-md disabled:bg-mist-300 disabled:cursor-not-allowed'
                  }`}
                >
                  {thursdayIsFull ? 'Group Full' : thursdayStatus === 'submitting' ? 'Reserving Your Spot...' : 'Reserve Your Spot'}
                </button>
              </form>
            </div>

            {userThursdayBookings.length > 0 && (
              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50 mt-8">
                <h3 className="font-serif text-xl font-medium text-forest-900 mb-4">Your Thursday Bookings</h3>
                <div className="space-y-3">
                  {userThursdayBookings.map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between bg-eucalyptus-50 p-4 rounded-xl border border-eucalyptus-200">
                      <div className="flex items-center space-x-4">
                        <UserCheck className="text-eucalyptus-600" size={20} strokeWidth={1.5} />
                        <div>
                          <p className="font-medium text-forest-900">{booking.name}</p>
                          <p className="text-sm text-mist-600">Booked on {new Date(booking.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span className="text-sm text-eucalyptus-700 font-medium">Confirmed</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Friday Circle Section */}
          <div className="mb-16">
            <h2 className="font-serif text-3xl font-medium text-forest-900 mb-8">Friday Afternoon Circle</h2>

            <div className="bg-gradient-to-br from-purple-50/80 to-sand-50/80 backdrop-blur-sm rounded-2xl p-8 md:p-10 shadow-sm border border-purple-200/50 mb-8">
              <div className="mb-6">
                <p className="text-mist-700 text-lg leading-relaxed mb-6">
                  End your week with connection and community. Our Friday circle provides a nurturing
                  environment to reflect on your experiences, share insights, and receive support as you
                  transition into the weekend.
                </p>
              </div>

              <div className="flex items-start space-x-4 mb-6">
                <Clock className="text-purple-600 mt-1 flex-shrink-0" size={24} strokeWidth={1.5} />
                <div>
                  <p className="font-medium text-forest-900 text-lg mb-2">Schedule</p>
                  <p className="text-mist-700">Every Friday at 2:00 PM AEST</p>
                  <p className="text-mist-700 mt-1">Sessions run for 60–80 minutes.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4 mb-6">
                <Users className="text-purple-600 mt-1 flex-shrink-0" size={24} strokeWidth={1.5} />
                <div>
                  <p className="font-medium text-forest-900 text-lg mb-2">Capacity</p>
                  {fridayIsFull ? (
                    <p className="text-red-600 font-medium">Circle is full (12/12)</p>
                  ) : (
                    <p className="text-eucalyptus-700 font-medium">
                      {fridaySpotsRemaining} {fridaySpotsRemaining === 1 ? 'spot' : 'spots'} remaining out of 12
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <Video className="text-purple-600 mt-1 flex-shrink-0" size={24} strokeWidth={1.5} />
                <div>
                  <p className="font-medium text-forest-900 text-lg mb-2">Format</p>
                  <p className="text-mist-700">Online via Zoom (link sent after booking)</p>
                </div>
              </div>
            </div>

            {fridayStatus === 'success' && (
              <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-2xl p-6 mb-8">
                <p className="text-eucalyptus-800 font-medium text-center">
                  Your spot in Friday's circle has been reserved! You'll receive a confirmation email with the Zoom link shortly.
                </p>
              </div>
            )}

            {fridayStatus === 'error' && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-8">
                <p className="text-red-800 font-medium text-center">
                  We weren't able to complete your booking. The circle may be full, or there was a technical issue. Please try again or contact us for support.
                </p>
              </div>
            )}

            {!fridayIsFull ? (
              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                <h3 className="font-serif text-2xl font-medium text-forest-900 mb-6">
                  Reserve Your Spot for Friday
                </h3>
                <p className="text-mist-700 mb-8 leading-relaxed">
                  When you're ready, complete the form below to reserve your place in Friday's circle.
                  We'll send you a confirmation email with all the details you need.
                </p>

                <form onSubmit={handleFridayBooking} className="space-y-6">
                  <div>
                    <label htmlFor="friday-name" className="block text-sm font-medium text-forest-800 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-mist-400" size={20} strokeWidth={1.5} />
                      <input
                        type="text"
                        id="friday-name"
                        required
                        value={fridayForm.name}
                        onChange={(e) => setFridayForm({ ...fridayForm, name: e.target.value })}
                        className="w-full pl-12 pr-4 py-3 border border-sand-300 rounded-xl focus:ring-2 focus:ring-eucalyptus-400 focus:border-transparent transition-all bg-white"
                        placeholder="Enter your full name"
                        disabled={fridayStatus === 'submitting'}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="friday-email" className="block text-sm font-medium text-forest-800 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-mist-400" size={20} strokeWidth={1.5} />
                      <input
                        type="email"
                        id="friday-email"
                        required
                        value={fridayForm.email}
                        onChange={(e) => setFridayForm({ ...fridayForm, email: e.target.value })}
                        className="w-full pl-12 pr-4 py-3 border border-sand-300 rounded-xl focus:ring-2 focus:ring-eucalyptus-400 focus:border-transparent transition-all bg-white"
                        placeholder="Enter your email"
                        disabled={fridayStatus === 'submitting'}
                      />
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <label className="flex items-start cursor-pointer">
                      <input
                        type="checkbox"
                        checked={fridayForm.consent}
                        onChange={(e) => setFridayForm({ ...fridayForm, consent: e.target.checked })}
                        className="mt-1 mr-3 h-4 w-4 text-eucalyptus-600 focus:ring-eucalyptus-500 border-gray-300 rounded"
                        required
                      />
                      <span className="text-sm text-forest-900 leading-relaxed">
                        I confirm that I have read and understand the circle information above.
                        I understand the confidential nature of peer circles and agree to respect the privacy of all participants.
                        I will receive session details via email at <strong>{fridayForm.email}</strong>.
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={fridayStatus === 'submitting'}
                    className="w-full bg-eucalyptus-600 text-white py-4 px-6 rounded-xl hover:bg-eucalyptus-700 transition-all disabled:bg-mist-300 disabled:cursor-not-allowed font-medium shadow-sm hover:shadow-md text-lg"
                  >
                    {fridayStatus === 'submitting' ? 'Reserving Your Spot...' : 'Reserve Your Spot'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
                <p className="text-red-800 font-medium text-lg mb-2">Friday Circle is Currently Full</p>
                <p className="text-red-700">We've reached capacity for this week's Friday circle. Please check our Thursday circle above, or return next week for new availability.</p>
              </div>
            )}

            {userFridayBookings.length > 0 && (
              <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50 mt-8">
                <h3 className="font-serif text-xl font-medium text-forest-900 mb-4">Your Friday Bookings</h3>
                <div className="space-y-3">
                  {userFridayBookings.map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between bg-eucalyptus-50 p-4 rounded-xl border border-eucalyptus-200">
                      <div className="flex items-center space-x-4">
                        <UserCheck className="text-eucalyptus-600" size={20} strokeWidth={1.5} />
                        <div>
                          <p className="font-medium text-forest-900">{booking.name}</p>
                          <p className="text-sm text-mist-600">Booked on {new Date(booking.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span className="text-sm text-eucalyptus-700 font-medium">Confirmed</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {circles.length > 0 && (
            <div className="space-y-6">
              <h2 className="font-serif text-3xl font-medium text-forest-900 mb-8">Other Available Circles</h2>
              {circles.map((circle) => {
                const isRegistered = registeredCircles.has(circle.id);
                const isFull = circle.status === 'full';

                return (
                  <div
                    key={circle.id}
                    className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm border border-sand-200/50"
                  >
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                      <div className="flex-1 mb-6 md:mb-0">
                        <h3 className="font-serif text-2xl font-medium text-forest-900 mb-4">{circle.title}</h3>
                        <p className="text-mist-700 mb-6 leading-relaxed">{circle.description}</p>

                        <div className="space-y-3">
                          <div className="flex items-center text-mist-700">
                            <Calendar className="mr-3 text-eucalyptus-600" size={18} strokeWidth={1.5} />
                            {new Date(circle.scheduled_at).toLocaleDateString('en-US', {
                              weekday: 'long',
                              month: 'long',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </div>
                          <div className="flex items-center text-mist-700">
                            <Clock className="mr-3 text-eucalyptus-600" size={18} strokeWidth={1.5} />
                            {new Date(circle.scheduled_at).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                            })}
                          </div>
                          <div className="flex items-center text-mist-700">
                            <Users className="mr-3 text-eucalyptus-600" size={18} strokeWidth={1.5} />
                            Max {circle.max_participants} participants
                          </div>
                        </div>

                        {isRegistered && circle.zoom_link && (
                          <a
                            href={circle.zoom_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center mt-6 text-eucalyptus-700 hover:text-eucalyptus-800 font-medium transition-colors"
                          >
                            <Video size={18} className="mr-2" strokeWidth={1.5} />
                            Zoom Link Available
                          </a>
                        )}
                      </div>

                      <div className="flex-shrink-0 md:ml-8">
                        {isRegistered ? (
                          <div>
                            <div className="flex items-center text-eucalyptus-700 font-medium mb-3">
                              <UserCheck size={20} className="mr-2" strokeWidth={1.5} />
                              Registered
                            </div>
                            <button
                              onClick={() => handleUnregister(circle.id)}
                              className="bg-sand-200 text-forest-800 px-6 py-3 rounded-xl hover:bg-sand-300 transition-all"
                            >
                              Cancel Registration
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleRegister(circle.id)}
                            disabled={isFull}
                            className={`px-8 py-3 rounded-xl transition-all font-medium shadow-sm ${
                              isFull
                                ? 'bg-mist-200 text-mist-600 cursor-not-allowed'
                                : 'bg-eucalyptus-600 text-white hover:bg-eucalyptus-700 hover:shadow-md'
                            }`}
                          >
                            {isFull ? 'Circle Full' : 'Register'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {circles.length === 0 && thursdayBookings.length === 0 && fridayBookings.length === 0 && (
            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-16 text-center shadow-sm border border-sand-200/50">
              <Users className="mx-auto text-mist-400 mb-6" size={64} strokeWidth={1.5} />
              <h3 className="font-serif text-2xl font-medium text-forest-900 mb-3">
                No Upcoming Circles Available
              </h3>
              <p className="text-mist-600 text-lg">Check back soon for new peer circle opportunities.</p>
            </div>
          )}
        </div>
      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode="register"
      />
    </div>
  );
}
