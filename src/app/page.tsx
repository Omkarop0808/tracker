'use client';

import { useState } from 'react';
import ApplicationForm from '@/components/ApplicationForm';
import ApplicationList from '@/components/ApplicationList';
import StatsBar from '@/components/StatsBar';

export default function Home() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [stats, setStats] = useState<any>(null);

  const handleFormSuccess = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
        <p className="text-slate-500 mt-1">Manage and track your job applications.</p>
      </div>
      
      <StatsBar stats={stats} />
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start h-[calc(100vh-280px)] min-h-[600px]">
        <div className="lg:col-span-2 relative h-full">
          <ApplicationForm onSuccess={handleFormSuccess} />
        </div>
        <div className="lg:col-span-3 h-full">
          <ApplicationList refreshTrigger={refreshTrigger} onStatsUpdate={setStats} />
        </div>
      </div>
    </main>
  );
}
