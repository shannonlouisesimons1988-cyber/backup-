import { useEffect, useState } from 'react';
import { Video, Calendar, Clock, Users, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, PeerGroup } from '../lib/supabase';
import { BackButton } from '../components/BackButton';
import { ZoomLinkManager } from '../components/ZoomLinkManager';
import { usePageTitle } from '../hooks/usePageTitle';

interface ZoomManagementPageProps {
  onNavigate: (page: string) => void;
}

export function ZoomManagementPage({ onNavigate }: ZoomManagementPageProps) {
  usePageTitle('Zoom Link Management');
  const { profile } = useAuth();
  const [peerGroups, setPeerGroups] = useState<PeerGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile && ['admin', 'super_admin', 'facilitator', 'senior_facilitator'].includes(profile.role)) {
      loadPeerGroups();
    }
  }, [profile]);

  const loadPeerGroups = async () => {
    try {
      const { data, error } = await supabase
        .from('peer_groups')
        .select('*')
        .order('day_of_week', { ascending: true });

      if (error) throw error;
      setPeerGroups(data || []);
    } catch (error) {
      console.error('Error loading peer groups:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!profile || !['admin', 'super_admin', 'facilitator', 'senior_facilitator'].includes(profile.role)) {
    return (
      <div className="min-h-screen bg-sand-50 pt-20 pb-12 px-4">
        <div className="max-w-4xl mx-auto">
          <BackButton onNavigate={onNavigate} />
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mt-8">
            <div className="flex items-start">
              <AlertCircle className="text-red-600 mr-3 flex-shrink-0" size={24} />
              <div>
                <h2 className="text-lg font-semibold text-red-900 mb-2">Access Denied</h2>
                <p className="text-red-800">
                  You need administrator or facilitator privileges to access this page.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sand-50 pt-20 pb-12 px-4">
      <div className="max-w-5xl mx-auto">
        <BackButton onNavigate={onNavigate} />

        <div className="mb-8">
          <div className="flex items-center mb-3">
            <Video className="text-eucalyptus-600 mr-3" size={32} strokeWidth={1.5} />
            <h1 className="text-3xl font-light text-forest-900">Zoom Link Management</h1>
          </div>
          <p className="text-mist-700 text-lg">
            Manage Zoom meeting links for all peer circles and sessions
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-eucalyptus-600"></div>
            <p className="text-mist-600 mt-4">Loading peer groups...</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-lg p-6 mb-8">
              <h3 className="font-medium text-forest-900 mb-2">How to Add Zoom Links</h3>
              <ol className="text-sm text-mist-700 space-y-2 list-decimal list-inside">
                <li>Create a Zoom meeting (scheduled or recurring) in your Zoom account</li>
                <li>Copy the meeting join URL from Zoom</li>
                <li>Click "Add Zoom Link" below for the relevant peer group</li>
                <li>Paste the URL and optionally add the Meeting ID and password</li>
                <li>Save - participants will see the link when they're enrolled</li>
              </ol>
            </div>

            {peerGroups.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm border border-sand-200 p-8 text-center">
                <Users className="mx-auto text-mist-400 mb-3" size={48} />
                <p className="text-mist-600">No peer groups found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {peerGroups.map((group) => (
                  <div
                    key={group.id}
                    className="bg-white rounded-lg shadow-sm border border-sand-200 p-6"
                  >
                    <div className="mb-4">
                      <h3 className="text-xl font-medium text-forest-900 mb-2">{group.name}</h3>
                      {group.description && (
                        <p className="text-mist-700 text-sm mb-3">{group.description}</p>
                      )}

                      <div className="flex flex-wrap gap-4 text-sm text-mist-600">
                        <div className="flex items-center">
                          <Calendar className="mr-2 text-eucalyptus-600" size={16} />
                          {group.day_of_week}s
                        </div>
                        <div className="flex items-center">
                          <Clock className="mr-2 text-eucalyptus-600" size={16} />
                          {group.time}
                        </div>
                        <div className="flex items-center">
                          <Users className="mr-2 text-eucalyptus-600" size={16} />
                          {group.current_enrollment} / {group.max_capacity} enrolled
                        </div>
                      </div>
                    </div>

                    <ZoomLinkManager
                      tableName="peer_groups"
                      recordId={group.id}
                      currentZoomLink={group.zoom_link}
                      currentMeetingId={group.meeting_id}
                      onUpdate={loadPeerGroups}
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="bg-sand-100 border border-sand-300 rounded-lg p-6 mt-8">
              <h3 className="font-medium text-forest-900 mb-3 flex items-center">
                <AlertCircle size={20} className="mr-2 text-clay-600" />
                Important Notes
              </h3>
              <ul className="text-sm text-mist-700 space-y-2">
                <li>• Zoom links are only visible to participants who are enrolled in the group</li>
                <li>• Use recurring meetings for weekly peer circles to maintain the same link</li>
                <li>• Ensure Waiting Room is enabled in Zoom for security</li>
                <li>• Update links here if you change meeting details in Zoom</li>
                <li>• Participants will receive the Zoom link via email after enrollment</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
