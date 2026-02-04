import { useEffect, useState } from 'react';
import { Users, AlertTriangle, FileText, Activity, Shield, Building2, Inbox, Phone, Check, Bell, Link, Video } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { BackButton } from '../components/BackButton';
import { AdminAnalytics } from '../components/AdminAnalytics';
import { useToast } from '../contexts/ToastContext';

interface SystemStats {
  total_users: number;
  total_clients: number;
  total_facilitators: number;
  total_clinics: number;
  active_risk_flags: number;
  unresolved_complaints: number;
  total_referrals: number;
  pending_referrals: number;
  pending_oncall_enquiries: number;
}

interface RiskFlag {
  id: string;
  severity: string;
  description: string;
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
  };
}

interface RecentUser {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  created_at: string;
}

interface Clinic {
  id: string;
  name: string;
  email: string | null;
  created_at: string;
}

interface Referral {
  id: string;
  referring_organization: string;
  client_first_name: string;
  client_last_name: string;
  client_email: string;
  status: string;
  created_at: string;
  clinic_id: string | null;
}

interface OnCallEnquiry {
  id: string;
  clinic_name: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  message: string;
  status: string;
  admin_notes: string;
  created_at: string;
  actioned_at: string | null;
}

interface AdminNotification {
  id: string;
  notification_type: string;
  title: string;
  message: string;
  metadata: any;
  is_read: boolean;
  created_at: string;
}

interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  clinic_id: string | null;
  has_premium_access: boolean;
  account_status: string;
  created_at: string;
  clinics?: {
    name: string;
  };
}

interface AdminDashboardPageProps {
  onNavigate: (page: string) => void;
}

export function AdminDashboardPage({ onNavigate }: AdminDashboardPageProps) {
  const { profile } = useAuth();
  const { addToast } = useToast();
  const [stats, setStats] = useState<SystemStats>({
    total_users: 0,
    total_clients: 0,
    total_facilitators: 0,
    total_clinics: 0,
    active_risk_flags: 0,
    unresolved_complaints: 0,
    total_referrals: 0,
    pending_referrals: 0,
    pending_oncall_enquiries: 0,
  });
  const [highRiskFlags, setHighRiskFlags] = useState<RiskFlag[]>([]);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [onCallEnquiries, setOnCallEnquiries] = useState<OnCallEnquiry[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUserManagement, setShowUserManagement] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [selectedClinicId, setSelectedClinicId] = useState<string>('');

  useEffect(() => {
    if (profile?.role === 'admin') {
      loadDashboardData();
    }
  }, [profile]);

  const loadDashboardData = async () => {
    try {
      const [
        usersRes,
        clientsRes,
        facilitatorsRes,
        clinicsCountRes,
        flagsRes,
        complaintsRes,
        highFlagsRes,
        recentUsersRes,
        clinicsRes,
        referralsRes,
        referralsCountRes,
        pendingReferralsRes,
        onCallEnquiriesRes,
        pendingOnCallRes,
        notificationsRes,
        allUsersRes,
      ] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'client'),
        supabase
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .in('role', ['facilitator', 'senior_facilitator']),
        supabase.from('clinics').select('id', { count: 'exact', head: true }),
        supabase
          .from('risk_flags')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'active'),
        supabase
          .from('complaints')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending'),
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
          .eq('severity', 'high')
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('profiles')
          .select('id, email, full_name, role, created_at')
          .order('created_at', { ascending: false })
          .limit(10),
        supabase
          .from('clinics')
          .select('id, name, email, created_at')
          .order('created_at', { ascending: false }),
        supabase
          .from('partner_client_referrals')
          .select('id, referring_organization, client_first_name, client_last_name, client_email, status, created_at, clinic_id')
          .order('created_at', { ascending: false })
          .limit(15),
        supabase
          .from('partner_client_referrals')
          .select('id', { count: 'exact', head: true }),
        supabase
          .from('partner_client_referrals')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending'),
        supabase
          .from('clinic_oncall_enquiries')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('clinic_oncall_enquiries')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending'),
        supabase
          .from('admin_notifications')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(20),
        supabase
          .from('profiles')
          .select(`
            id,
            email,
            full_name,
            role,
            clinic_id,
            has_premium_access,
            account_status,
            created_at,
            clinics (
              name
            )
          `)
          .order('created_at', { ascending: false }),
      ]);

      setStats({
        total_users: usersRes.count || 0,
        total_clients: clientsRes.count || 0,
        total_facilitators: facilitatorsRes.count || 0,
        total_clinics: clinicsCountRes.count || 0,
        active_risk_flags: flagsRes.count || 0,
        unresolved_complaints: complaintsRes.count || 0,
        total_referrals: referralsCountRes.count || 0,
        pending_referrals: pendingReferralsRes.count || 0,
        pending_oncall_enquiries: pendingOnCallRes.count || 0,
      });

      if (highFlagsRes.data) setHighRiskFlags(highFlagsRes.data as any);
      if (recentUsersRes.data) setRecentUsers(recentUsersRes.data);
      if (clinicsRes.data) setClinics(clinicsRes.data);
      if (referralsRes.data) setReferrals(referralsRes.data);
      if (onCallEnquiriesRes.data) setOnCallEnquiries(onCallEnquiriesRes.data);
      if (notificationsRes.data) setNotifications(notificationsRes.data);
      if (allUsersRes.data) setAllUsers(allUsersRes.data as any);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkNotificationRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('admin_notifications')
        .update({
          is_read: true,
          read_by: profile?.id,
          read_at: new Date().toISOString(),
        })
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(notifications.map(n =>
        n.id === notificationId ? { ...n, is_read: true } : n
      ));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleLinkUserToClinic = async (userId: string) => {
    if (!selectedClinicId) {
      addToast('Please select a clinic', 'error');
      return;
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ clinic_id: selectedClinicId })
        .eq('id', userId);

      if (error) throw error;

      addToast('User linked to clinic successfully', 'success');
      setEditingUserId(null);
      setSelectedClinicId('');
      await loadDashboardData();
    } catch (error) {
      console.error('Error linking user to clinic:', error);
      addToast('Failed to link user to clinic', 'error');
    }
  };

  const handleUpdateEnquiryStatus = async (enquiryId: string, newStatus: 'contacted' | 'completed') => {
    try {
      const { error } = await supabase
        .from('clinic_oncall_enquiries')
        .update({
          status: newStatus,
          actioned_by: profile?.id,
          actioned_at: new Date().toISOString(),
        })
        .eq('id', enquiryId);

      if (error) throw error;

      addToast(`Enquiry marked as ${newStatus}`, 'success');
      await loadDashboardData();
    } catch (error) {
      console.error('Error updating enquiry:', error);
      addToast('Failed to update enquiry status', 'error');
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
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-light text-forest-900 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-mist-600">System-wide oversight and management</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-9 gap-4 mb-8">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-sand-200">
            <div className="flex flex-col items-center">
              <div className="bg-blue-100 w-10 h-10 rounded-full flex items-center justify-center mb-2">
                <Users className="text-blue-700" size={20} />
              </div>
              <span className="text-2xl font-bold text-forest-900">{stats.total_users}</span>
              <h3 className="text-xs font-semibold text-forest-900 mt-1 text-center">Total Users</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-sand-200">
            <div className="flex flex-col items-center">
              <div className="bg-eucalyptus-100 w-10 h-10 rounded-full flex items-center justify-center mb-2">
                <Users className="text-eucalyptus-700" size={20} />
              </div>
              <span className="text-2xl font-bold text-forest-900">{stats.total_clients}</span>
              <h3 className="text-xs font-semibold text-forest-900 mt-1 text-center">Clients</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-sand-200">
            <div className="flex flex-col items-center">
              <div className="bg-amber-100 w-10 h-10 rounded-full flex items-center justify-center mb-2">
                <Activity className="text-amber-700" size={20} />
              </div>
              <span className="text-2xl font-bold text-forest-900">{stats.total_facilitators}</span>
              <h3 className="text-xs font-semibold text-forest-900 mt-1 text-center">Facilitators</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-sand-200">
            <div className="flex flex-col items-center">
              <div className="bg-teal-100 w-10 h-10 rounded-full flex items-center justify-center mb-2">
                <Building2 className="text-teal-700" size={20} />
              </div>
              <span className="text-2xl font-bold text-forest-900">{stats.total_clinics}</span>
              <h3 className="text-xs font-semibold text-forest-900 mt-1 text-center">Clinics</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-sand-200">
            <div className="flex flex-col items-center">
              <div className="bg-green-100 w-10 h-10 rounded-full flex items-center justify-center mb-2">
                <Inbox className="text-green-700" size={20} />
              </div>
              <span className="text-2xl font-bold text-forest-900">{stats.total_referrals}</span>
              <h3 className="text-xs font-semibold text-forest-900 mt-1 text-center">Referrals</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-sand-200">
            <div className="flex flex-col items-center">
              <div className="bg-yellow-100 w-10 h-10 rounded-full flex items-center justify-center mb-2">
                <FileText className="text-yellow-700" size={20} />
              </div>
              <span className="text-2xl font-bold text-forest-900">{stats.pending_referrals}</span>
              <h3 className="text-xs font-semibold text-forest-900 mt-1 text-center">Pending</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-sand-200">
            <div className="flex flex-col items-center">
              <div className="bg-red-100 w-10 h-10 rounded-full flex items-center justify-center mb-2">
                <AlertTriangle className="text-red-700" size={20} />
              </div>
              <span className="text-2xl font-bold text-forest-900">{stats.active_risk_flags}</span>
              <h3 className="text-xs font-semibold text-forest-900 mt-1 text-center">Risk Flags</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-sand-200">
            <div className="flex flex-col items-center">
              <div className="bg-orange-100 w-10 h-10 rounded-full flex items-center justify-center mb-2">
                <Shield className="text-orange-700" size={20} />
              </div>
              <span className="text-2xl font-bold text-forest-900">{stats.unresolved_complaints}</span>
              <h3 className="text-xs font-semibold text-forest-900 mt-1 text-center">Complaints</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-sand-200">
            <div className="flex flex-col items-center">
              <div className="bg-slate-100 w-10 h-10 rounded-full flex items-center justify-center mb-2">
                <Phone className="text-slate-700" size={20} />
              </div>
              <span className="text-2xl font-bold text-forest-900">{stats.pending_oncall_enquiries}</span>
              <h3 className="text-xs font-semibold text-forest-900 mt-1 text-center">On-Call</h3>
            </div>
          </div>
        </div>

        <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-forest-900 mb-1">Zoom Link Management</h3>
              <p className="text-sm text-mist-700">Manage virtual meeting links for peer groups and sessions</p>
            </div>
            <button
              onClick={() => onNavigate('zoom-management')}
              className="bg-eucalyptus-600 text-white px-4 py-2 rounded-md hover:bg-eucalyptus-700 transition-colors flex items-center gap-2"
            >
              <Video size={18} />
              Manage Zoom Links
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
              <Bell className="mr-2 text-blue-700" size={20} />
              Recent Notifications
            </h3>
            {notifications.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {notifications.slice(0, 10).map((notification) => (
                  <div
                    key={notification.id}
                    className={`border-l-4 ${notification.is_read ? 'border-gray-300 bg-gray-50' : 'border-blue-500 bg-blue-50'} pl-4 py-3 rounded-r`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-forest-900">{notification.title}</p>
                        <p className="text-sm text-mist-700 mt-1">{notification.message}</p>
                        <p className="text-xs text-mist-500 mt-1">
                          {new Date(notification.created_at).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      {!notification.is_read && (
                        <button
                          onClick={() => handleMarkNotificationRead(notification.id)}
                          className="ml-3 p-1 text-blue-700 hover:bg-blue-100 rounded"
                          title="Mark as read"
                        >
                          <Check size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-mist-600 text-sm">No notifications.</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-forest-900 flex items-center">
                <Users className="mr-2 text-green-700" size={20} />
                User Management
              </h3>
              <button
                onClick={() => setShowUserManagement(!showUserManagement)}
                className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 text-sm transition-colors"
              >
                {showUserManagement ? 'Hide' : 'Show All Users'}
              </button>
            </div>
            {showUserManagement ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {allUsers.map((user) => (
                  <div
                    key={user.id}
                    className="border border-sand-200 p-3 rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-medium text-forest-900">{user.full_name || user.email}</p>
                        <p className="text-xs text-mist-600">{user.email}</p>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs px-2 py-1 rounded bg-eucalyptus-100 text-eucalyptus-800 capitalize">
                            {user.role}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded ${
                            user.account_status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {user.account_status}
                          </span>
                          {user.has_premium_access && (
                            <span className="text-xs px-2 py-1 rounded bg-amber-100 text-amber-800">
                              Premium
                            </span>
                          )}
                        </div>
                        {user.clinics && (
                          <p className="text-xs text-mist-600 mt-1">
                            Clinic: {user.clinics.name}
                          </p>
                        )}
                      </div>
                    </div>
                    {editingUserId === user.id ? (
                      <div className="mt-3 pt-3 border-t border-sand-200">
                        <label className="block text-xs font-medium text-forest-900 mb-1">
                          Link to Clinic
                        </label>
                        <div className="flex gap-2">
                          <select
                            value={selectedClinicId}
                            onChange={(e) => setSelectedClinicId(e.target.value)}
                            className="flex-1 text-sm px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                          >
                            <option value="">Select Clinic</option>
                            {clinics.map((clinic) => (
                              <option key={clinic.id} value={clinic.id}>
                                {clinic.name}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => handleLinkUserToClinic(user.id)}
                            className="px-3 py-1 bg-green-700 text-white rounded hover:bg-green-800 text-xs"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => {
                              setEditingUserId(null);
                              setSelectedClinicId('');
                            }}
                            className="px-3 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setEditingUserId(user.id)}
                        className="mt-2 px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-xs flex items-center gap-1"
                      >
                        <Link size={12} />
                        Link to Clinic
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-mist-600 text-sm">Click "Show All Users" to manage user accounts and clinic linkages.</p>
            )}
          </div>
        </div>

        <div className="my-8">
          <AdminAnalytics />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
              <AlertTriangle className="mr-2 text-red-700" size={20} />
              High-Severity Risk Flags
            </h3>
            {highRiskFlags.length > 0 ? (
              <div className="space-y-3">
                {highRiskFlags.map((flag) => (
                  <div
                    key={flag.id}
                    className="border-l-4 border-red-500 pl-4 py-3 bg-red-50 rounded-r"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <p className="font-medium text-forest-900">
                        {(flag.profiles as any)?.full_name || (flag.profiles as any)?.email || 'User'}
                      </p>
                      <span className="text-xs px-2 py-1 rounded bg-red-200 text-red-800">HIGH</span>
                    </div>
                    <p className="text-sm text-mist-700 line-clamp-2">{flag.description}</p>
                    <p className="text-xs text-mist-500 mt-1">
                      {new Date(flag.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-mist-600 text-sm">No high-severity flags.</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
              <FileText className="mr-2 text-blue-700" size={20} />
              Recent User Registrations
            </h3>
            {recentUsers.length > 0 ? (
              <div className="space-y-3">
                {recentUsers.map((user) => (
                  <div
                    key={user.id}
                    className="border-l-4 border-blue-500 pl-4 py-3 bg-blue-50 rounded-r"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-forest-900">
                          {user.full_name || user.email}
                        </p>
                        <p className="text-xs text-mist-600">{user.email}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs px-2 py-1 rounded bg-eucalyptus-100 text-eucalyptus-800 capitalize">
                          {user.role}
                        </span>
                        <p className="text-xs text-mist-500 mt-1">
                          {new Date(user.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-mist-600 text-sm">No recent registrations.</p>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
              <Building2 className="mr-2 text-teal-700" size={20} />
              Partner Clinics
            </h3>
            {clinics.length > 0 ? (
              <div className="space-y-3">
                {clinics.map((clinic) => (
                  <div
                    key={clinic.id}
                    className="border-l-4 border-teal-500 pl-4 py-3 bg-teal-50 rounded-r"
                  >
                    <p className="font-medium text-forest-900">{clinic.name}</p>
                    {clinic.email && (
                      <p className="text-sm text-mist-600">{clinic.email}</p>
                    )}
                    <p className="text-xs text-mist-500 mt-1">
                      Added {new Date(clinic.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-mist-600 text-sm">No partner clinics yet.</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
            <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
              <Inbox className="mr-2 text-green-700" size={20} />
              Recent Referrals
            </h3>
            {referrals.length > 0 ? (
              <div className="space-y-3">
                {referrals.slice(0, 10).map((referral) => (
                  <div
                    key={referral.id}
                    className="border-l-4 border-green-500 pl-4 py-3 bg-green-50 rounded-r"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-forest-900">
                          {referral.client_first_name} {referral.client_last_name}
                        </p>
                        <p className="text-sm text-mist-600">{referral.referring_organization}</p>
                        <p className="text-xs text-mist-500 mt-1">
                          {new Date(referral.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded capitalize ${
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
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-mist-600 text-sm">No referrals yet.</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200 mt-6">
          <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
            <FileText className="mr-2 text-blue-700" size={20} />
            All Referrals Overview
          </h3>
          {referrals.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-sand-200">
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Client</th>
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Organization</th>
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
                      <td className="py-3 px-2 text-sm text-mist-700">{referral.referring_organization}</td>
                      <td className="py-3 px-2 text-sm text-mist-700">{referral.client_email}</td>
                      <td className="py-3 px-2">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded capitalize ${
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
            <p className="text-mist-600 text-sm">No referrals to display.</p>
          )}
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200 mt-6">
          <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
            <Phone className="mr-2 text-slate-700" size={20} />
            24-Hour On-Call Service Enquiries
          </h3>
          {onCallEnquiries.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-sand-200">
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Clinic</th>
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Contact</th>
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Phone</th>
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Email</th>
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Message</th>
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Status</th>
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Date</th>
                    <th className="text-left py-3 px-2 font-semibold text-forest-900 text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {onCallEnquiries.map((enquiry) => (
                    <tr key={enquiry.id} className="border-b border-sand-100 hover:bg-sand-50">
                      <td className="py-3 px-2">
                        <p className="font-medium text-forest-900">{enquiry.clinic_name}</p>
                      </td>
                      <td className="py-3 px-2 text-sm text-mist-700">{enquiry.contact_name}</td>
                      <td className="py-3 px-2 text-sm text-mist-700">{enquiry.contact_phone}</td>
                      <td className="py-3 px-2 text-sm text-mist-700">{enquiry.contact_email}</td>
                      <td className="py-3 px-2 text-sm text-mist-700 max-w-xs truncate">{enquiry.message || '-'}</td>
                      <td className="py-3 px-2">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded capitalize ${
                          enquiry.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : enquiry.status === 'contacted'
                            ? 'bg-blue-100 text-blue-800'
                            : enquiry.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {enquiry.status}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-sm text-mist-600">
                        {new Date(enquiry.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex gap-2">
                          {enquiry.status === 'pending' && (
                            <button
                              onClick={() => handleUpdateEnquiryStatus(enquiry.id, 'contacted')}
                              className="p-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                              title="Mark as contacted"
                            >
                              <Phone size={16} />
                            </button>
                          )}
                          {enquiry.status !== 'completed' && (
                            <button
                              onClick={() => handleUpdateEnquiryStatus(enquiry.id, 'completed')}
                              className="p-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                              title="Mark as completed"
                            >
                              <Check size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-mist-600 text-sm">No on-call enquiries yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
