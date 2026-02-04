import { useState } from 'react';
import { Video, ExternalLink, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ZoomLinkManagerProps {
  tableName: 'bookings' | 'peer_groups' | 'one_on_one_sessions';
  recordId: string;
  currentZoomLink?: string | null;
  currentMeetingId?: string | null;
  onUpdate?: () => void;
}

export function ZoomLinkManager({
  tableName,
  recordId,
  currentZoomLink,
  currentMeetingId,
  onUpdate,
}: ZoomLinkManagerProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [zoomLink, setZoomLink] = useState(currentZoomLink || '');
  const [meetingId, setMeetingId] = useState(currentMeetingId || '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSave = async () => {
    if (!zoomLink.trim()) {
      setError('Zoom link is required');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const { error: rpcError } = await supabase.rpc('set_zoom_link', {
        p_table_name: tableName,
        p_record_id: recordId,
        p_zoom_link: zoomLink.trim(),
        p_meeting_id: meetingId.trim() || null,
        p_meeting_password: password.trim() || null,
      });

      if (rpcError) throw rpcError;

      setSuccess('Zoom link saved successfully');
      setIsEditing(false);

      if (onUpdate) {
        onUpdate();
      }

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error saving Zoom link:', err);
      setError(err instanceof Error ? err.message : 'Failed to save Zoom link');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setZoomLink(currentZoomLink || '');
    setMeetingId(currentMeetingId || '');
    setPassword('');
    setError('');
    setSuccess('');
    setIsEditing(false);
  };

  if (!isEditing && currentZoomLink) {
    return (
      <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-lg p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center mb-2">
              <Video size={18} className="text-eucalyptus-600 mr-2" />
              <span className="font-medium text-forest-900">Zoom Link Set</span>
            </div>
            <a
              href={currentZoomLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-eucalyptus-700 hover:text-eucalyptus-800 flex items-center"
            >
              View Link <ExternalLink size={14} className="ml-1" />
            </a>
            {currentMeetingId && (
              <p className="text-sm text-mist-600 mt-1">Meeting ID: {currentMeetingId}</p>
            )}
          </div>
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm text-eucalyptus-700 hover:text-eucalyptus-800 font-medium"
          >
            Edit
          </button>
        </div>
      </div>
    );
  }

  if (!isEditing && !currentZoomLink) {
    return (
      <button
        onClick={() => setIsEditing(true)}
        className="inline-flex items-center text-eucalyptus-700 hover:text-eucalyptus-800 font-medium text-sm"
      >
        <Video size={16} className="mr-2" />
        Add Zoom Link
      </button>
    );
  }

  return (
    <div className="bg-sand-50 border border-sand-200 rounded-lg p-4">
      <h4 className="font-medium text-forest-900 mb-3 flex items-center">
        <Video size={18} className="mr-2" />
        Set Zoom Meeting Link
      </h4>

      <div className="space-y-3">
        <div>
          <label htmlFor="zoom-link" className="block text-sm font-medium text-mist-700 mb-1">
            Zoom Join URL <span className="text-red-600">*</span>
          </label>
          <input
            id="zoom-link"
            type="url"
            value={zoomLink}
            onChange={(e) => setZoomLink(e.target.value)}
            placeholder="https://zoom.us/j/..."
            className="w-full px-3 py-2 border border-sand-300 rounded-md focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor="meeting-id" className="block text-sm font-medium text-mist-700 mb-1">
            Meeting ID (optional)
          </label>
          <input
            id="meeting-id"
            type="text"
            value={meetingId}
            onChange={(e) => setMeetingId(e.target.value)}
            placeholder="123 456 7890"
            className="w-full px-3 py-2 border border-sand-300 rounded-md focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-mist-700 mb-1">
            Meeting Password (optional)
          </label>
          <input
            id="password"
            type="text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password if required"
            className="w-full px-3 py-2 border border-sand-300 rounded-md focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent"
          />
        </div>

        {error && (
          <div className="flex items-start bg-red-50 border border-red-200 rounded-md p-3">
            <AlertCircle size={18} className="text-red-600 mr-2 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-start bg-green-50 border border-green-200 rounded-md p-3">
            <CheckCircle size={18} className="text-green-600 mr-2 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-green-800">{success}</p>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex-1 bg-eucalyptus-600 text-white px-4 py-2 rounded-md hover:bg-eucalyptus-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : 'Save Link'}
          </button>
          <button
            onClick={handleCancel}
            disabled={loading}
            className="flex-1 bg-sand-200 text-forest-800 px-4 py-2 rounded-md hover:bg-sand-300 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
