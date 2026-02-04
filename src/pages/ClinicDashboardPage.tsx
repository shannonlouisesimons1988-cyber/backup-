import { useEffect, useState } from 'react';
import { Users, TrendingUp, DollarSign, FileText, Award, Phone, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { BackButton } from '../components/BackButton';
import { EmergencyEscalationModal } from '../components/EmergencyEscalationModal';
import { RiskFlagCard } from '../components/RiskFlagCard';

interface Facilitator {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
}

interface PayoutSummary {
  facilitator_id: string;
  facilitator_name: string;
  total_commission: number;
  referral_count: number;
}

interface ClientReferral {
  id: string;
  referring_organization: string;
  client_first_name: string;
  client_last_name: string;
  client_email: string;
  status: string;
  created_at: string;
}

interface ClinicStats {
  total_facilitators: number;
  total_clients: number;
  total_revenue: number;
  pending_payouts: number;
}

interface RiskFlag {
  id: string;
  user_id: string;
  severity: string;
  severity_level: string;
  notes: string;
  status: string;
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
  };
}

interface ClinicDashboardPageProps {
  onNavigate: (page: string) => void;
}

export function ClinicDashboardPage({ onNavigate }: ClinicDashboardPageProps) {
  const { profile, user } = useAuth();
  const [facilitators, setFacilitators] = useState<Facilitator[]>([]);
  const [payoutSummary, setPayoutSummary] = useState<PayoutSummary[]>([]);
  const [referrals, setReferrals] = useState<ClientReferral[]>([]);
  const [activeFlags, setActiveFlags] = useState<RiskFlag[]>([]);
  const [stats, setStats] = useState<ClinicStats>({
    total_facilitators: 0,
    total_clients: 0,
    total_revenue: 0,
    pending_payouts: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showEscalationModal, setShowEscalationModal] = useState(false);
  const [notificationStatuses, setNotificationStatuses] = useState<Record<string, any>>({});

  useEffect(() => {
    if (user && profile?.role === 'clinic' && profile.clinic_id) {
      loadDashboardData();
    }
  }, [user, profile]);

  const loadDashboardData = async () => {
    if (!profile?.clinic_id) return;

    try {
      const [facilitatorsRes, clientsRes, commissionRes, referralsRes, flagsRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, full_name, email, created_at')
          .eq('clinic_id', profile.clinic_id)
          .in('role', ['facilitator', 'senior_facilitator'])
          .order('created_at', { ascending: false }),
        supabase
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('clinic_id', profile.clinic_id)
          .eq('role', 'client'),
        supabase
          .from('referral_commissions')
          .select('*')
          .eq('clinic_id', profile.clinic_id),
        supabase
          .from('partner_client_referrals')
          .select('id, referring_organization, client_first_name, client_last_name, client_email, status, created_at')
          .eq('clinic_id', profile.clinic_id)
          .order('created_at', { ascending: false })
          .limit(10),
        supabase
          .from('risk_flags')
          .select(`
            *,
            profiles:user_id (
              full_name,
              email,
              clinic_id
            )
          `)
          .eq('status', 'active')
          .order('created_at', { ascending: false })
          .limit(10)
      ]);

      if (facilitatorsRes.data) {
        setFacilitators(facilitatorsRes.data);
        setStats(prev => ({ ...prev, total_facilitators: facilitatorsRes.data.length }));
      }

      if (referralsRes.data) {
        setReferrals(referralsRes.data);
      }

      if (flagsRes.data) {
        const clinicFlags = (flagsRes.data as any[]).filter(
          flag => flag.profiles?.clinic_id === profile.clinic_id
        );
        setActiveFlags(clinicFlags as any);
        await loadNotificationStatuses(clinicFlags as any);
      }

      if (clientsRes.count !== null) {
        setStats(prev => ({ ...prev, total_clients: clientsRes.count || 0 }));
      }

      if (commissionRes.data) {
        const totalRevenue = commissionRes.data.reduce((sum, comm) => sum + (comm.commission_amount || 0), 0);
        const pendingPayouts = commissionRes.data
          .filter((comm) => comm.payout_status === 'pending')
          .reduce((sum, comm) => sum + (comm.commission_amount || 0), 0);

        setStats(prev => ({
          ...prev,
          total_revenue: totalRevenue,
          pending_payouts: pendingPayouts,
        }));

        const facilitatorMap = new Map<string, PayoutSummary>();
        commissionRes.data.forEach((comm: any) => {
          const existing = facilitatorMap.get(comm.facilitator_id) || {
            facilitator_id: comm.facilitator_id,
            facilitator_name: comm.facilitator_name || 'Unknown',
            total_commission: 0,
            referral_count: 0,
          };
          existing.total_commission += comm.commission_amount || 0;
          existing.referral_count += 1;
          facilitatorMap.set(comm.facilitator_id, existing);
        });

        setPayoutSummary(Array.from(facilitatorMap.values()));
      }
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
              Clinic Dashboard
            </h1>
            <p className="text-mist-600">Manage your clinic operations and team</p>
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

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center">
                <Users className="text-blue-700" size={24} />
              </div>
              <span className="text-3xl font-bold text-forest-900">
                {stats.total_facilitators}
              </span>
            </div>
            <h3 className="font-semibold text-forest-900 mb-1">Facilitators</h3>
            <p className="text-sm text-mist-600">Active team members</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-eucalyptus-100 w-12 h-12 rounded-full flex items-center justify-center">
                <Award className="text-eucalyptus-700" size={24} />
              </div>
              <span className="text-3xl font-bold text-forest-900">
                {stats.total_clients}
              </span>
            </div>
            <h3 className="font-semibold text-forest-900 mb-1">Clients</h3>
            <p className="text-sm text-mist-600">Total served</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center">
                <DollarSign className="text-green-700" size={24} />
              </div>
              <span className="text-3xl font-bold text-forest-900">
                ${stats.total_revenue.toFixed(0)}
              </span>
            </div>
            <h3 className="font-semibold text-forest-900 mb-1">Total Revenue</h3>
            <p className="text-sm text-mist-600">All-time earnings</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-amber-100 w-12 h-12 rounded-full flex items-center justify-center">
                <TrendingUp className="text-amber-700" size={24} />
              </div>
              <span className="text-3xl font-bold text-forest-900">
                ${stats.pending_payouts.toFixed(0)}
              </span>
            </div>
            <h3 className="font-semibold text-forest-900 mb-1">Pending</h3>
            <p className="text-sm text-mist-600">Awaiting payout</p>
          </div>
        </div>

        {activeFlags.length > 0 && (
          <div className="bg-red-50 border border-red-200 p-6 rounded-xl shadow-sm mb-6">
            <h3 className="font-semibold text-red-900 mb-4 flex items-center">
              <AlertTriangle className="mr-2 text-red-700" size={20} />
              Active Risk Flags ({activeFlags.length})
            </h3>
            <div className="space-y-3">
              {activeFlags.slice(0, 5).map((flag) => (
                <RiskFlagCard
                  key={flag.id}
                  flag={flag}
                  notificationStatus={notificationStatuses[flag.id]}
                  showNotificationStatus={true}
                />
              ))}
            </div>
            {activeFlags.length > 5 && (
              <p className="text-sm text-red-700 mt-3">
                +{activeFlags.length - 5} more risk flags require attention
              </p>
            )}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
              <Users className="mr-2 text-blue-700" size={20} />
              Your Facilitators
            </h3>
            {facilitators.length > 0 ? (
              <div className="space-y-3">
                {facilitators.map((facilitator) => (
                  <div
                    key={facilitator.id}
                    className="border-l-4 border-blue-500 pl-4 py-3 bg-blue-50 rounded-r"
                  >
                    <p className="font-medium text-forest-900">
                      {facilitator.full_name || facilitator.email}
                    </p>
                    <p className="text-sm text-mist-600">{facilitator.email}</p>
                    <p className="text-xs text-mist-500 mt-1">
                      Joined {new Date(facilitator.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-mist-600 text-sm">No facilitators yet.</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
              <FileText className="mr-2 text-eucalyptus-700" size={20} />
              Facilitator Earnings
            </h3>
            {payoutSummary.length > 0 ? (
              <div className="space-y-3">
                {payoutSummary.map((summary) => (
                  <div
                    key={summary.facilitator_id}
                    className="border-l-4 border-eucalyptus-500 pl-4 py-3 bg-eucalyptus-50 rounded-r"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-forest-900">{summary.facilitator_name}</p>
                        <p className="text-sm text-mist-600">
                          {summary.referral_count} referral{summary.referral_count !== 1 ? 's' : ''}
                        </p>
                      </div>
                      <span className="text-lg font-bold text-eucalyptus-700">
                        ${summary.total_commission.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-mist-600 text-sm">No earnings data yet.</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
          <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
            <FileText className="mr-2 text-teal-700" size={20} />
            Referral Inbox
          </h3>
          {referrals.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-sand-200">
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Client</th>
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Email</th>
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Status</th>
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {referrals.map((referral) => (
                    <tr key={referral.id} className="border-b border-sand-100 hover:bg-sand-50">
                      <td className="py-3 px-2">
                        <p className="font-medium text-forest-900">
                          {referral.client_first_name} {referral.client_last_name}
                        </p>
                      </td>
                      <td className="py-3 px-2 text-sm text-mist-700">{referral.client_email}</td>
                      <td className="py-3 px-2">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                          referral.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : referral.status === 'contacted'
                            ? 'bg-blue-100 text-blue-800'
                            : referral.status === 'accepted'
                            ? 'bg-green-100 text-green-800'
                            : referral.status === 'declined'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {referral.status}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-sm text-mist-600">
                        {new Date(referral.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-mist-600 text-sm">No client referrals yet.</p>
          )}
        </div>

        <EmergencyEscalationModal
          isOpen={showEscalationModal}
          onClose={() => setShowEscalationModal(false)}
        />
      </div>
    </div>
  );
}
