'use client';

import React from 'react';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/dashboard/StatCard';

export default function DashboardOverview() {
  // Mock data for initial layout commit
  const stats = {
    totalClients: 12,
    totalClientsDelta: 2,
    consultationsThisMonth: 18,
    revenueThisMonth: 24500,
    upcomingNext7Days: 4,
  };

  const handleNewConsultation = () => {
    // Will be wired later
    alert('New Consultation dialog will open here');
  };

  return (
    <div className="flex flex-col">
      <PageHeader title="Overview" description="Monitor astrology consultations, client metrics, and earnings.">
        <button
          onClick={handleNewConsultation}
          className="bg-[--accent-primary] hover:bg-[--accent-primary-hover] text-white h-8 px-4 text-[13px] font-medium rounded-[--radius-sm] transition-all focus-visible:ring-2 focus-visible:ring-[--accent-glow] focus-visible:outline-none"
        >
          New Consultation
        </button>
      </PageHeader>

      {/* Row 1 - Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Clients"
          value={stats.totalClients}
          delta={{ value: stats.totalClientsDelta, isPositive: true, text: 'this month' }}
        />
        <StatCard
          label="Consultations This Month"
          value={stats.consultationsThisMonth}
          delta={{ value: '+15%', isPositive: true, text: 'vs last month' }}
        />
        <StatCard
          label="Revenue This Month"
          value={`₹${stats.revenueThisMonth.toLocaleString('en-IN')}`}
          delta={{ value: '+8%', isPositive: true, text: 'vs last month' }}
          highlightAmber={true}
        />
        <StatCard
          label="Upcoming in Next 7 Days"
          value={stats.upcomingNext7Days}
          delta={{ value: 'Active', isPositive: true, text: 'scheduled sessions' }}
        />
      </div>

      {/* Placeholder for Row 2 (Recent & Upcoming tables) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 h-[350px] flex items-center justify-center text-[--text-muted] text-[13px]">
          Recent Consultations will appear here.
        </div>
        <div className="lg:col-span-2 bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 h-[350px] flex items-center justify-center text-[--text-muted] text-[13px]">
          Upcoming Consultations will appear here.
        </div>
      </div>
    </div>
  );
}
