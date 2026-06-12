'use client';

import React from 'react';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/dashboard/StatCard';
import RecentConsultations from '@/components/dashboard/RecentConsultations';
import UpcomingConsultations from '@/components/dashboard/UpcomingConsultations';
import { Consultation } from '@/types';

export default function DashboardOverview() {
  const stats = {
    totalClients: 12,
    totalClientsDelta: 2,
    consultationsThisMonth: 18,
    revenueThisMonth: 24500,
    upcomingNext7Days: 4,
  };

  // Mock consultations for visual layout before wiring API
  const mockConsultations: Consultation[] = [
    {
      id: '1',
      clientId: 'c1',
      client: { id: 'c1', name: 'Aarav Sharma', email: 'aarav@example.com', phone: '+91 98765 43210', zodiacSign: 'Aries' },
      type: 'birth-chart',
      status: 'scheduled',
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      durationMinutes: 60,
      amount: 1500,
      paid: false,
      sessionNotes: null,
      remedies: null,
      followUpDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      clientId: 'c2',
      client: { id: 'c2', name: 'Ishaan Patel', email: 'ishaan@example.com', phone: '+91 87654 32109', zodiacSign: 'Taurus' },
      type: 'yearly',
      status: 'completed',
      scheduledAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      durationMinutes: 45,
      amount: 2500,
      paid: true,
      sessionNotes: 'Detailed analysis of 10th house lord.',
      remedies: 'Wear yellow sapphire on index finger.',
      followUpDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '3',
      clientId: 'c3',
      client: { id: 'c3', name: 'Ananya Iyer', email: 'ananya@example.com', phone: '+91 76543 21098', zodiacSign: 'Gemini' },
      type: 'muhurta',
      status: 'scheduled',
      scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      durationMinutes: 30,
      amount: 1000,
      paid: true,
      sessionNotes: null,
      remedies: null,
      followUpDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '4',
      clientId: 'c4',
      client: { id: 'c4', name: 'Kabir Malhotra', email: 'kabir@example.com', phone: '+91 99887 76655', zodiacSign: 'Leo' },
      type: 'remedial',
      status: 'completed',
      scheduledAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      durationMinutes: 60,
      amount: 3500,
      paid: true,
      sessionNotes: 'Discussed relationship issues and Rahu transit remedies.',
      remedies: 'Chant Rahu Beej Mantra 108 times daily.',
      followUpDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  const handleNewConsultation = () => {
    alert('New Consultation action clicked');
  };

  return (
    <div className="flex flex-col">
      <PageHeader title="Overview" description="Monitor astrology consultations, client metrics, and earnings.">
        <button
          onClick={handleNewConsultation}
          className="bg-[--accent-primary] hover:bg-[--accent-primary-hover] text-white h-8 px-4 text-[13px] font-medium rounded-[--radius-sm] transition-all focus-visible:ring-2 focus-visible:ring-[--accent-glow] focus-visible:outline-none cursor-pointer"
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

      {/* Row 2 - Recent & Upcoming Consultations */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 h-[420px]">
          <RecentConsultations consultations={mockConsultations} />
        </div>
        <div className="lg:col-span-2 h-[420px]">
          <UpcomingConsultations consultations={mockConsultations} />
        </div>
      </div>
    </div>
  );
}
