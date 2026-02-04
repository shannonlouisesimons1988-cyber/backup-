import { useEffect, useState } from 'react';
import { Download as DownloadIcon, FileText, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Download } from '../lib/supabase';
import { BackButton } from '../components/BackButton';

interface DownloadsPageProps {
  onNavigate: (page: string) => void;
}

export function DownloadsPage({ onNavigate }: DownloadsPageProps) {
  const { profile } = useAuth();
  const [downloads, setDownloads] = useState<Download[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDownloads();
  }, []);

  const loadDownloads = async () => {
    try {
      const { data, error } = await supabase
        .from('downloads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDownloads(data || []);
    } catch (error) {
      console.error('Error loading downloads:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (download: Download) => {
    if (download.requires_premium && !profile?.has_premium_access) {
      alert('This resource requires premium access. Please upgrade to download.');
      return;
    }

    try {
      await supabase
        .from('downloads')
        .update({ download_count: download.download_count + 1 })
        .eq('id', download.id);

      window.open(download.file_url, '_blank');
    } catch (error) {
      console.error('Error tracking download:', error);
    }
  };

  const canAccess = (download: Download) => {
    return !download.requires_premium || profile?.has_premium_access;
  };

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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Journal Prompts & Resources</h1>
          <p className="text-gray-600">
            Download guided journal prompts and integration resources to support your journey.
          </p>
        </div>

        {!profile?.has_premium_access && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 mb-8">
            <div className="flex items-start">
              <Lock className="text-amber-600 mt-1 mr-3 flex-shrink-0" size={20} />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2 text-sm">
                  Unlock Premium Resources
                </h3>
                <p className="text-gray-700 text-sm leading-relaxed">
                  Some resources require premium access. Upgrade to unlock our complete library of
                  integration materials.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {downloads.map((download) => {
            const hasAccess = canAccess(download);

            return (
              <div
                key={download.id}
                className={`bg-white rounded-lg shadow-sm border ${
                  hasAccess ? 'border-gray-200' : 'border-amber-200'
                } p-6`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start">
                    <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                      <FileText className="text-green-700" size={20} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">{download.title}</h3>
                      {download.requires_premium && (
                        <span className="inline-flex items-center text-xs font-medium text-amber-700 bg-amber-100 px-2 py-1 rounded">
                          <Lock size={12} className="mr-1" />
                          Premium
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                  {download.description}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    {download.download_count} downloads
                  </span>
                  <button
                    onClick={() => handleDownload(download)}
                    disabled={!hasAccess}
                    className={`flex items-center px-4 py-2 rounded-md transition-colors text-sm font-medium ${
                      hasAccess
                        ? 'bg-green-700 text-white hover:bg-green-800'
                        : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                    }`}
                  >
                    <DownloadIcon size={16} className="mr-2" />
                    {hasAccess ? 'Download' : 'Requires Premium'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {downloads.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <FileText className="mx-auto text-gray-400 mb-4" size={48} />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Resources Available</h3>
            <p className="text-gray-600">Check back soon for new integration resources.</p>
          </div>
        )}

        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-3">About Journal Prompts</h3>
          <p className="text-gray-700 text-sm leading-relaxed mb-3">
            Journaling is one of the most effective integration tools. Our prompts are designed to
            help you:
          </p>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start">
              <span className="text-green-700 mr-2">•</span>
              <span>Process and make sense of your experiences</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-700 mr-2">•</span>
              <span>Identify meaningful insights and patterns</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-700 mr-2">•</span>
              <span>Translate insights into actionable steps</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-700 mr-2">•</span>
              <span>Track your integration progress over time</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
