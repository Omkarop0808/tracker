'use client';
import { useEffect, useState } from 'react';
import StatusBadge from './StatusBadge';
import { ExternalLink, Trash2 } from 'lucide-react';

export default function ApplicationList({ refreshTrigger, onStatsUpdate }: { refreshTrigger: number, onStatsUpdate: (stats: any) => void }) {
  const [applications, setApplications] = useState<any[]>([]);
  const [filter, setFilter] = useState('All');
  
  const fetchApps = async () => {
    try {
      const res = await fetch('/api/applications');
      const json = await res.json();
      if (json.data) {
        setApplications(json.data);
        if (json.stats) onStatsUpdate(json.stats);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchApps();
  }, [refreshTrigger]);

  const handleDelete = async (id: number) => {
    try {
      await fetch(`/api/applications/${id}`, { method: 'DELETE' });
      fetchApps();
    } catch (e) {
      console.error(e);
    }
  };

  const filtered = filter === 'All' ? applications : applications.filter(a => a.status === filter);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 flex flex-wrap gap-2">
        {['All', 'Applied', 'Interview Scheduled', 'Rejected', 'Offer Received'].map(f => (
          <button 
            key={f} 
            onClick={() => setFilter(f)}
            className={`px-3 py-1 text-sm rounded-full transition-colors ${filter === f ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="overflow-y-auto flex-1 p-4">
        {filtered.length === 0 ? (
          <div className="text-center text-slate-500 mt-8">No applications found.</div>
        ) : (
          <div className="space-y-4">
            {filtered.map(app => (
              <div key={app.id} className="p-4 rounded-lg border border-slate-100 bg-slate-50 hover:bg-white transition-colors relative group">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900">{app.company}</h3>
                    {app.job_url && (
                      <a href={app.job_url} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-indigo-600">
                        <ExternalLink size={16} />
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={app.status} />
                    <button onClick={() => handleDelete(app.id)} className="text-slate-300 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="text-sm font-medium text-slate-700 mb-1">{app.role}</div>
                <div className="flex justify-between text-xs text-slate-500">
                  <span>{new Date(app.date_applied).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).replace(',', '')}</span>
                  <span>{app.email}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
