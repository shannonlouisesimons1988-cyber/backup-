import { useEffect, useState } from 'react';
import { Calendar, AlertTriangle, TrendingUp, DollarSign, Phone } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { BackButton } from '../components/BackButton';
import { EmergencyEscalationModal } from '../components/EmergencyEscalationModal';
import { RiskFlagCard } from '../components/RiskFlagCard';

interface Booking {
  id: string;
  user_id: string;
  session_type: string;
  scheduled_at: string;
  status: string;
  profiles: {
    full_name: string;
    email: string;
  };
}

interface RiskFlag {
  id: string;
  user_id: string;
  severity: string;
  description: string;
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
  };
}

interface ReferralStat {
  total_referrals: number;
  total_commission: number;
  pending_commission: number;
}

interface FacilitatorDashboardPageProps {
  onNavigate: (page: string) => void;
}

export function FacilitatorDashboardPage({ onNavigate }: FacilitatorDashboardPageProps) {
  const { profile, user } = useAuth();
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
  const [activeFlags, setActiveFlags] = useState<RiskFlag[]>([]);
  const [referralStats, setReferralStats] = useState<ReferralStat | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEscalationModal, setShowEscalationModal] = useState(false);
  const [notificationStatuses, setNotificationStatuses] = useState<Record<string, any>>({});

  useEffect(() => {
    if (user && (profile?.role === 'facilitator' || profile?.role === 'admin')) {
      loadDashboardData();
    }
  }, [user, profile]);

  const loadDashboardData = async () => {
    try {
      const [bookingsRes, flagsRes, referralRes] = await Promise.all([
        supabase
          .from('bookings')
          .select(`
            *,
            profiles:user_id (
              full_name,
              email
            )
          `)
          .eq('status', 'scheduled')
          .gte('scheduled_at', new Date().toISOString())
          .order('scheduled_at', { ascending: true })
          .limit(10),
        supabase
          .from('risk_flags')
          .select(`
            *,
            profiles:user_id (
              full_name,
              email
            )
          `)
          .eq('status', 'active')
          .order('created_at', { ascending: false })
          .limit(5),
        supabase.rpc('get_facilitator_referral_stats', { facilitator_id: user!.id })
      ]);

      if (bookingsRes.data) setUpcomingBookings(bookingsRes.data as any);
      if (flagsRes.data) {
        setActiveFlags(flagsRes.data as any);
        await loadNotificationStatuses(flagsRes.data as any);
      }
      if (referralRes.data) setReferralStats(referralRes.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadNotificationStatuses = async (flags: RiskFlag[]) => {
    try {
      const statuses: Record<string, any> = {};

      for (const flag of flags) {
        const { count: adminCount } = await supabase
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'admin');

        const { data: notifications } = await supabase
          .from('risk_flag_notifications')
          .select('id, read_at, acknowledged_at')
          .eq('risk_flag_id', flag.id);

        statuses[flag.id] = {
          total_admins: adminCount || 0,
          notified_count: notifications?.length || 0,
          acknowledged_count: notifications?.filter(n => n.acknowledged_at).length || 0
        };
      }

      setNotificationStatuses(statuses);
    } catch (error) {
      console.error('Error loading notification statuses:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center text-mist-600">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <BackButton onNavigate={onNavigate} />
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-serif font-light text-forest-900 mb-2">
              Facilitator Dashboard
            </h1>
            <p className="text-mist-600">Welcome back, {profile?.full_name || 'Facilitator'}</p>
          </div>
          <button
            onClick={() => setShowEscalationModal(true)}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
            aria-label="Emergency escalation pathway"
          >
            <Phone size={18} />
            <span className="hidden sm:inline">Emergency Escalation</span>
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center">
                <Calendar className="text-blue-700" size={24} />
              </div>
              <span className="text-3xl font-bold text-forest-900">
                {upcomingBookings.length}
              </span>
            </div>
            <h3 className="font-semibold text-forest-900 mb-1">Upcoming Sessions</h3>
            <p className="text-sm text-mist-600">Scheduled this week</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-amber-100 w-12 h-12 rounded-full flex items-center justify-center">
                <AlertTriangle className="text-amber-700" size={24} />
              </div>
              <span className="text-3xl font-bold text-forest-900">
                {activeFlags.length}
              </span>
            </div>
            <h3 className="font-semibold text-forest-900 mb-1">Active Risk Flags</h3>
            <p className="text-sm text-mist-600">Require attention</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-eucalyptus-100 w-12 h-12 rounded-full flex items-center justify-center">
                <DollarSign className="text-eucalyptus-700" size={24} />
              </div>
              <span className="text-3xl font-bold text-forest-900">
                ${referralStats?.total_commission?.toFixed(0) || 0}
              </span>
            </div>
            <h3 className="font-semibold text-forest-900 mb-1">Total Earnings</h3>
            <p className="text-sm text-mist-600">From referrals</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
              <Calendar className="mr-2 text-blue-700" size={20} />
              Upcoming Sessions
            </h3>
            {upcomingBookings.length > 0 ? (
              <div className="space-y-3">
                {upcomingBookings.map((booking) => (
                  <div key={booking.id} className="border-l-4 border-blue-500 pl-4 py-3 bg-blue-50 rounded-r">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-forest-900">
                          {(booking.profiles as any)?.full_name || (booking.profiles as any)?.email || 'Client'}
                        </p>
                        <p className="text-sm text-mist-600">
                          {booking.session_type === '1on1' ? '1:1 Integration' : 'Group Session'}
                        </p>
                      </div>
                      <span className="text-xs text-mist-600">
                        {new Date(booking.scheduled_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-mist-600 text-sm">No upcoming sessions scheduled.</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
              <AlertTriangle className="mr-2 text-amber-700" size={20} />
              Active Risk Flags
            </h3>
            {activeFlags.length > 0 ? (
              <div className="space-y-3">
                {activeFlags.map((flag) => (
                  <RiskFlagCard
                    key={flag.id}
                    flag={{
                      ...flag,
                      status: 'active'
                    }}
                    notificationStatus={notificationStatuses[flag.id]}
                    showNotificationStatus={true}
                  />
                ))}
              </div>
            ) : (
              <p className="text-mist-600 text-sm">No active risk flags.</p>
            )}
          </div>
        </div>

        {referralStats && (
          <div className="mt-6 bg-gradient-to-r from-eucalyptus-50 to-sand-50 p-6 rounded-xl shadow-sm border border-eucalyptus-200">
            <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
              <TrendingUp className="mr-2 text-eucalyptus-700" size={20} />
              Referral Performance
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-mist-600 mb-1">Total Referrals</p>
                <p className="text-2xl font-bold text-forest-900">{referralStats.total_referrals || 0}</p>
              </div>
              <div>
                <p className="text-sm text-mist-600 mb-1">Total Earned</p>
                <p className="text-2xl font-bold text-eucalyptus-700">
                  ${referralStats.total_commission?.toFixed(2) || '0.00'}
                </p>
              </div>
              <div>
                <p className="text-sm text-mist-600 mb-1">Pending</p>
                <p className="text-2xl font-bold text-amber-700">
                  ${referralStats.pending_commission?.toFixed(2) || '0.00'}
                </p>
              </div>
            </div>
          </div>
        )}

        <EmergencyEscalationModal
          isOpen={showEscalationModal}
          onClose={() => setShowEscalationModal(false)}
        />
      </div>
    </div>
  );
}
