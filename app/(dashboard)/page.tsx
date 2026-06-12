'use client';

import React, { useState, useEffect } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/dashboard/StatCard';
import RecentConsultations from '@/components/dashboard/RecentConsultations';
import UpcomingConsultations from '@/components/dashboard/UpcomingConsultations';
import ActionCenter from '@/components/dashboard/ActionCenter';
import { Consultation } from '@/types';
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { apiCache } from '@/lib/cache';

export default function DashboardOverview() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadDashboardData(useCache = true) {
    if (useCache) {
      const cachedStats = apiCache.get('stats');
      const cachedCons = apiCache.get('consultations');
      if (cachedStats && cachedCons) {
        setStats(cachedStats);
        setConsultations(cachedCons);
        setLoading(false);
      }
    }

    try {
      const [statsRes, consultationsRes] = await Promise.all([
        fetch('/api/stats').then((res) => res.json()),
        fetch('/api/consultations').then((res) => res.json()),
      ]);
      setStats(statsRes);
      setConsultations(consultationsRes);
      apiCache.set('stats', statsRes);
      apiCache.set('consultations', consultationsRes);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboardData(true);
  }, []);

  const handleNewConsultation = () => {
    // Navigate to consultations which will allow launching consultation schedules
    router.push('/consultations');
  };

  return (
    <div className="flex flex-col">
      <PageHeader title="Overview" description="Monitor astrology consultations, client metrics, and earnings.">
        <button
          onClick={handleNewConsultation}
          className="bg-[--accent-primary] hover:bg-[--accent-primary-hover] text-white h-8 px-4 text-[13px] font-medium rounded-[--radius-sm] transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-[--accent-glow] focus-visible:outline-none cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Consultation
        </button>
      </PageHeader>

      {/* Row 1 - Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Clients"
          value={loading ? '...' : stats?.totalClients || 0}
          delta={
            loading
              ? undefined
              : {
                  value: `+${stats?.totalClientsThisMonth || 0}`,
                  isPositive: true,
                  text: 'new this month',
                }
          }
        />
        <StatCard
          label="Consultations This Month"
          value={loading ? '...' : stats?.consultationsThisMonth || 0}
          delta={
            loading
              ? undefined
              : {
                  value: 'Active',
                  isPositive: true,
                  text: 'sessions logged',
                }
          }
        />
        <StatCard
          label="Revenue This Month"
          value={loading ? '...' : `₹${(stats?.revenueThisMonth || 0).toLocaleString('en-IN')}`}
          delta={
            loading
              ? undefined
              : {
                  value: 'Completed',
                  isPositive: true,
                  text: 'earned this month',
                }
          }
          highlightAmber={true}
        />
        <StatCard
          label="Upcoming in Next 7 Days"
          value={loading ? '...' : stats?.upcomingNext7Days || 0}
          delta={
            loading
              ? undefined
              : {
                  value: 'Scheduled',
                  isPositive: true,
                  text: 'sessions upcoming',
                }
          }
        />
      </div>

      {/* Row 2 - Recent & Upcoming Consultations */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
        <div className="lg:col-span-3 h-[420px]">
          <RecentConsultations consultations={consultations} loading={loading} />
        </div>
        <div className="lg:col-span-2 h-[420px]">
          <UpcomingConsultations consultations={consultations} loading={loading} />
        </div>
      </div>

      {/* Row 3 - Action Required (Action Center) */}
      <ActionCenter actionItems={stats?.actionItems || null} loading={loading} onRefresh={() => loadDashboardData(false)} />
    </div>
  );
}
