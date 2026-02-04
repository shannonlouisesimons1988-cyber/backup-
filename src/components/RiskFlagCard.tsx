import { AlertTriangle, Clock, CheckCircle, Bell } from 'lucide-react';

interface RiskFlagCardProps {
  flag: {
    id: string;
    user_id: string;
    severity: string;
    severity_level?: string;
    description?: string;
    notes?: string;
    created_at: string;
    status: string;
    profiles?: {
      full_name?: string;
      email?: string;
    };
  };
  notificationStatus?: {
    total_admins: number;
    notified_count: number;
    acknowledged_count: number;
  };
  showNotificationStatus?: boolean;
}

export function RiskFlagCard({ flag, notificationStatus, showNotificationStatus = false }: RiskFlagCardProps) {
  const severity = flag.severity_level || flag.severity;
  const notes = flag.notes || flag.description || '';

  const getSeverityColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'critical':
      case 'high':
        return {
          border: 'border-red-500',
          bg: 'bg-red-50',
          badge: 'bg-red-200 text-red-800',
          text: 'text-red-800'
        };
      case 'medium':
      case 'moderate':
        return {
          border: 'border-amber-500',
          bg: 'bg-amber-50',
          badge: 'bg-amber-200 text-amber-800',
          text: 'text-amber-800'
        };
      case 'low':
        return {
          border: 'border-yellow-500',
          bg: 'bg-yellow-50',
          badge: 'bg-yellow-200 text-yellow-800',
          text: 'text-yellow-800'
        };
      default:
        return {
          border: 'border-mist-500',
          bg: 'bg-mist-50',
          badge: 'bg-mist-200 text-mist-800',
          text: 'text-mist-800'
        };
    }
  };

  const colors = getSeverityColor(severity);

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  return (
    <div className={`border-l-4 ${colors.border} ${colors.bg} pl-4 py-3 rounded-r`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-medium text-forest-900">
              {flag.profiles?.full_name || flag.profiles?.email || 'Client'}
            </p>
            <span className={`text-xs px-2 py-1 rounded font-medium ${colors.badge}`}>
              {severity?.toUpperCase()}
            </span>
          </div>
          {notes && (
            <p className="text-sm text-mist-700 line-clamp-2 mb-2">{notes}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-mist-600">
          <div className="flex items-center gap-1">
            <Clock size={12} />
            <span>{formatTimestamp(flag.created_at)}</span>
          </div>
          {flag.status && (
            <div className="flex items-center gap-1">
              {flag.status === 'active' && <AlertTriangle size={12} className="text-amber-600" />}
              {flag.status === 'resolved' && <CheckCircle size={12} className="text-eucalyptus-600" />}
              {flag.status === 'escalated' && <Bell size={12} className="text-red-600" />}
              <span className="capitalize">{flag.status}</span>
            </div>
          )}
        </div>

        {showNotificationStatus && notificationStatus && (
          <div className="flex items-center gap-1 text-xs">
            <Bell size={12} className="text-eucalyptus-600" />
            <span className="text-mist-600">
              {notificationStatus.acknowledged_count}/{notificationStatus.total_admins} acknowledged
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
