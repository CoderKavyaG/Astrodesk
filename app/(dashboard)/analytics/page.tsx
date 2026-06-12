'use client';

import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/dashboard/StatCard';
import { CONSULTATION_TYPES } from '@/lib/constants';

export default function AnalyticsPage() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Mock data for initial visual layout commit
  const stats = {
    totalClients: 12,
    allTimeConsultations: 43,
    allTimeRevenue: 58500,
    upcomingSessions: 4,
  };

  const revenueData = [
    { month: 'Jan', amount: 5000 },
    { month: 'Feb', amount: 8500 },
    { month: 'Mar', amount: 12000 },
    { month: 'Apr', amount: 9500 },
    { month: 'May', amount: 11000 },
    { month: 'Jun', amount: 12500 },
  ];

  const typeData = [
    { name: 'birth-chart', label: 'Birth Chart', count: 18 },
    { name: 'yearly', label: 'Yearly Reading', count: 10 },
    { name: 'muhurta', label: 'Muhurta', count: 6 },
    { name: 'prashna', label: 'Prashna', count: 4 },
    { name: 'remedial', label: 'Remedial', count: 5 },
  ];

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Analytics"
        description="Monitor business revenue and consultation profiles."
      />

      {/* Row 1: Stat Cards (All-time totals) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Clients (All Time)"
          value={stats.totalClients}
          delta={{ value: '+2', isPositive: true, text: 'vs last month' }}
        />
        <StatCard
          label="All-Time Consultations"
          value={stats.allTimeConsultations}
          delta={{ value: '+12%', isPositive: true, text: 'vs last month' }}
        />
        <StatCard
          label="All-Time Revenue"
          value={`₹${stats.allTimeRevenue.toLocaleString('en-IN')}`}
          delta={{ value: '+18%', isPositive: true, text: 'vs last month' }}
          highlightAmber={true}
        />
        <StatCard
          label="Upcoming Sessions"
          value={stats.upcomingSessions}
          delta={{ value: 'Scheduled', isPositive: true, text: 'pending completion' }}
        />
      </div>

      {/* Row 2: Charts (Revenue Area + Type Bar) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Left: Revenue Area Chart */}
        <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 flex flex-col">
          <div className="mb-4">
            <h3 className="text-[14px] font-semibold text-[--text-primary] tracking-tight">
              Revenue Over Time
            </h3>
            <span className="text-[11px] text-[--text-muted]">
              Monthly breakdown of consultation earnings (INR)
            </span>
          </div>
          <div className="h-[300px] w-full">
            {!isMounted ? (
              <div className="h-full flex items-center justify-center text-[12px] text-[--text-muted] font-mono">
                Loading Chart...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B6FF5" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#8B6FF5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
                  <XAxis
                    dataKey="month"
                    stroke="var(--text-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--text-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `₹${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-overlay)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '12px',
                    }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                    labelStyle={{ color: 'var(--text-secondary)' }}
                    formatter={(value: any) => [`₹${value}`, 'Revenue']}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#8B6FF5"
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Right: Consultation Type Bar Chart */}
        <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 flex flex-col">
          <div className="mb-4">
            <h3 className="text-[14px] font-semibold text-[--text-primary] tracking-tight">
              Consultations by Type
            </h3>
            <span className="text-[11px] text-[--text-muted]">
              Distribution of sessions across consultation categories
            </span>
          </div>
          <div className="h-[300px] w-full">
            {!isMounted ? (
              <div className="h-full flex items-center justify-center text-[12px] text-[--text-muted] font-mono">
                Loading Chart...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
                  <XAxis
                    dataKey="label"
                    stroke="var(--text-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--text-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-overlay)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '12px',
                    }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                    labelStyle={{ color: 'var(--text-secondary)' }}
                    formatter={(value: any) => [value, 'Sessions']}
                  />
                  <Bar
                    dataKey="count"
                    fill="#8B6FF5"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={45}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Row 3 Placeholder */}
      <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 h-[200px] flex items-center justify-center text-[--text-muted] text-[13px]">
        Zodiac distribution will be built here in the next step.
      </div>
    </div>
  );
}
