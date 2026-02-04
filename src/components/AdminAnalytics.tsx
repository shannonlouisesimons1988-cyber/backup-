import { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Users, DollarSign, Activity, Target } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AnalyticsData {
  total_users: number;
  active_users_day: number;
  active_users_week: number;
  active_users_month: number;
  registration_conversion: number;
  payment_conversion: number;
  peer_circle_conversion: number;
  total_revenue: number;
  avg_session_duration: number;
  retention_rate_7d: number;
  retention_rate_30d: number;
  top_features: Array<{ feature: string; usage_count: number }>;
  funnel_dropoff: Array<{ stage: string; users: number; dropoff_rate: number }>;
}

export function AdminAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    total_users: 0,
    active_users_day: 0,
    active_users_week: 0,
    active_users_month: 0,
    registration_conversion: 0,
    payment_conversion: 0,
    peer_circle_conversion: 0,
    total_revenue: 0,
    avg_session_duration: 0,
    retention_rate_7d: 0,
    retention_rate_30d: 0,
    top_features: [],
    funnel_dropoff: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const [usersData, activityData, revenueData, featuresData] = await Promise.all([
        loadUserMetrics(),
        loadActivityMetrics(),
        loadRevenueMetrics(),
        loadFeatureAdoption(),
      ]);

      setAnalytics({
        ...usersData,
        ...activityData,
        ...revenueData,
        ...featuresData,
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserMetrics = async () => {
    const { count: total } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const { count: activeDay } = await supabase
      .from('resource_usage_tracking')
      .select('user_id', { count: 'exact', head: true })
      .gte('last_accessed_at', oneDayAgo.toISOString());

    const { count: activeWeek } = await supabase
      .from('resource_usage_tracking')
      .select('user_id', { count: 'exact', head: true })
      .gte('last_accessed_at', oneWeekAgo.toISOString());

    const { count: activeMonth } = await supabase
      .from('resource_usage_tracking')
      .select('user_id', { count: 'exact', head: true })
      .gte('last_accessed_at', oneMonthAgo.toISOString());

    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const { count: newUsers7d } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgo.toISOString());

    const { count: returned7d } = await supabase
      .from('resource_usage_tracking')
      .select('user_id', { count: 'exact', head: true })
      .gte('last_accessed_at', sevenDaysAgo.toISOString());

    const retention_7d = newUsers7d ? ((returned7d || 0) / newUsers7d) * 100 : 0;

    return {
      total_users: total || 0,
      active_users_day: activeDay || 0,
      active_users_week: activeWeek || 0,
      active_users_month: activeMonth || 0,
      retention_rate_7d: Math.round(retention_7d),
      retention_rate_30d: 0,
    };
  };

  const loadActivityMetrics = async () => {
    const { count: totalProfiles } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    const { count: registeredUsers } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .not('email', 'is', null);

    const { count: paidUsers } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('payment_status', 'paid');

    const { count: peerCircleUsers } = await supabase
      .from('peer_group_enrollments')
      .select('user_id', { count: 'exact', head: true });

    const regConversion = totalProfiles ? (registeredUsers || 0) / totalProfiles * 100 : 0;
    const payConversion = totalProfiles ? (paidUsers || 0) / totalProfiles * 100 : 0;
    const peerConversion = totalProfiles ? (peerCircleUsers || 0) / totalProfiles * 100 : 0;

    const funnelData = [
      { stage: 'Visited Site', users: totalProfiles || 0, dropoff_rate: 0 },
      { stage: 'Registered', users: registeredUsers || 0, dropoff_rate: totalProfiles ? ((totalProfiles - (registeredUsers || 0)) / totalProfiles * 100) : 0 },
      { stage: 'Paid', users: paidUsers || 0, dropoff_rate: registeredUsers ? ((registeredUsers - (paidUsers || 0)) / registeredUsers * 100) : 0 },
      { stage: 'Peer Circle', users: peerCircleUsers || 0, dropoff_rate: registeredUsers ? ((registeredUsers - (peerCircleUsers || 0)) / registeredUsers * 100) : 0 },
    ];

    return {
      registration_conversion: Math.round(regConversion),
      payment_conversion: Math.round(payConversion),
      peer_circle_conversion: Math.round(peerConversion),
      funnel_dropoff: funnelData,
    };
  };

  const loadRevenueMetrics = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('payment_status')
      .eq('payment_status', 'paid');

    const estimatedRevenue = (data?.length || 0) * 49;

    return {
      total_revenue: estimatedRevenue,
      avg_session_duration: 0,
    };
  };

  const loadFeatureAdoption = async () => {
    const { data } = await supabase
      .from('resource_usage_tracking')
      .select('resource_name, access_count')
      .order('access_count', { ascending: false })
      .limit(5);

    const features = (data || []).map(item => ({
      feature: item.resource_name,
      usage_count: item.access_count,
    }));

    return { top_features: features };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-eucalyptus-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <BarChart3 className="w-6 h-6 text-eucalyptus-600" />
        <h2 className="text-2xl font-bold text-forest-900">Platform Analytics</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-blue-100 w-10 h-10 rounded-full flex items-center justify-center">
              <Users className="text-blue-700" size={20} />
            </div>
            <div>
              <p className="text-sm text-mist-600">Total Users</p>
              <p className="text-2xl font-bold text-forest-900">{analytics.total_users}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-green-100 w-10 h-10 rounded-full flex items-center justify-center">
              <Activity className="text-green-700" size={20} />
            </div>
            <div>
              <p className="text-sm text-mist-600">Active Today</p>
              <p className="text-2xl font-bold text-forest-900">{analytics.active_users_day}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-amber-100 w-10 h-10 rounded-full flex items-center justify-center">
              <Activity className="text-amber-700" size={20} />
            </div>
            <div>
              <p className="text-sm text-mist-600">Active This Week</p>
              <p className="text-2xl font-bold text-forest-900">{analytics.active_users_week}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-purple-100 w-10 h-10 rounded-full flex items-center justify-center">
              <Activity className="text-purple-700" size={20} />
            </div>
            <div>
              <p className="text-sm text-mist-600">Active This Month</p>
              <p className="text-2xl font-bold text-forest-900">{analytics.active_users_month}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
          <div className="flex items-center gap-3 mb-3">
            <Target className="text-eucalyptus-600" size={20} />
            <h3 className="font-semibold text-forest-900">Registration Rate</h3>
          </div>
          <p className="text-3xl font-bold text-forest-900">{analytics.registration_conversion}%</p>
          <p className="text-sm text-mist-600 mt-1">of visitors register</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
          <div className="flex items-center gap-3 mb-3">
            <DollarSign className="text-green-600" size={20} />
            <h3 className="font-semibold text-forest-900">Payment Rate</h3>
          </div>
          <p className="text-3xl font-bold text-forest-900">{analytics.payment_conversion}%</p>
          <p className="text-sm text-mist-600 mt-1">of users pay</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
          <div className="flex items-center gap-3 mb-3">
            <Users className="text-teal-600" size={20} />
            <h3 className="font-semibold text-forest-900">Peer Circle Rate</h3>
          </div>
          <p className="text-3xl font-bold text-forest-900">{analytics.peer_circle_conversion}%</p>
          <p className="text-sm text-mist-600 mt-1">join circles</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="text-eucalyptus-600" size={20} />
            <h3 className="font-semibold text-forest-900">Funnel Drop-off</h3>
          </div>
          <div className="space-y-3">
            {analytics.funnel_dropoff.map((stage, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-forest-900">{stage.stage}</span>
                  <span className="text-sm text-mist-600">{stage.users} users</span>
                </div>
                <div className="w-full bg-sand-200 rounded-full h-2">
                  <div
                    className="bg-eucalyptus-600 h-2 rounded-full transition-all"
                    style={{ width: `${100 - stage.dropoff_rate}%` }}
                  ></div>
                </div>
                {stage.dropoff_rate > 0 && (
                  <p className="text-xs text-red-600 mt-1">
                    {Math.round(stage.dropoff_rate)}% drop-off
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
          <div className="flex items-center gap-3 mb-4">
            <Activity className="text-eucalyptus-600" size={20} />
            <h3 className="font-semibold text-forest-900">Top Features</h3>
          </div>
          <div className="space-y-3">
            {analytics.top_features.length > 0 ? (
              analytics.top_features.map((feature, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-forest-900">{feature.feature}</span>
                  <span className="text-sm text-mist-600">{feature.usage_count} uses</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-mist-600">No feature usage data available</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
          <div className="flex items-center gap-3 mb-3">
            <DollarSign className="text-green-600" size={20} />
            <h3 className="font-semibold text-forest-900">Est. Revenue</h3>
          </div>
          <p className="text-3xl font-bold text-forest-900">${analytics.total_revenue}</p>
          <p className="text-sm text-mist-600 mt-1">total estimated</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
          <div className="flex items-center gap-3 mb-3">
            <TrendingUp className="text-eucalyptus-600" size={20} />
            <h3 className="font-semibold text-forest-900">7-Day Retention</h3>
          </div>
          <p className="text-3xl font-bold text-forest-900">{analytics.retention_rate_7d}%</p>
          <p className="text-sm text-mist-600 mt-1">users return</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-sand-200">
          <div className="flex items-center gap-3 mb-3">
            <Activity className="text-teal-600" size={20} />
            <h3 className="font-semibold text-forest-900">Engagement</h3>
          </div>
          <p className="text-3xl font-bold text-forest-900">
            {analytics.total_users > 0 ? Math.round((analytics.active_users_week / analytics.total_users) * 100) : 0}%
          </p>
          <p className="text-sm text-mist-600 mt-1">weekly active</p>
        </div>
      </div>
    </div>
  );
}
