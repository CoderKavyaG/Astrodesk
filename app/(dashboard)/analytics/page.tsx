'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/dashboard/StatCard';
import AstrologerAvatar from '@/components/ui/AstrologerAvatar';
import { CONSULTATION_TYPES } from '@/lib/constants';
import { Loader2 } from 'lucide-react';
import { apiCache } from '@/lib/cache';
import { getAstrologerColor, formatCurrency } from '@/lib/utils';

export default function AnalyticsPage() {
  const [isMounted, setIsMounted] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIsMounted(true);
    
    const cached = apiCache.get('stats');
    if (cached) {
      setStats(cached);
      setLoading(false);
    }

    async function loadStats() {
      try {
        const res = await fetch('/api/stats');
        if (!res.ok) throw new Error('Failed to fetch analytics stats');
        const data = await res.json();
        setStats(data);
        apiCache.set('stats', data);
      } catch (err) {
        console.error('Failed to load stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  // Map type data labels
  const mappedTypeData = useMemo(() => {
    return (stats?.consultationsByType || []).map((item: any) => {
      const match = CONSULTATION_TYPES.find((t) => t.value === item.type);
      return {
        name: item.type,
        label: match ? match.label : item.type,
        count: item.count,
      };
    });
  }, [stats]);

  // Transform monthly revenue data for StackedAreaChart
  const stackedRevenueData = useMemo(() => {
    if (!stats?.astrologerLeaderboard || stats.astrologerLeaderboard.length === 0) return [];
    
    // Find all months listed from the first astrologer
    const months = stats.astrologerLeaderboard[0]?.monthlyRevenue.map((r: any) => r.month) || [];
    
    return months.map((month: string) => {
      const row: any = { month };
      stats.astrologerLeaderboard.forEach((astro: any) => {
        const monthData = astro.monthlyRevenue.find((r: any) => r.month === month);
        row[astro.name] = monthData ? monthData.revenue : 0;
      });
      return row;
    });
  }, [stats]);

  const getAstroColor = (name: string) => {
    if (name.includes('Ramesh')) return '#8B6FF5';
    if (name.includes('Kavya')) return '#4CAF7D';
    if (name.includes('Sunita')) return '#D4A853';
    return getAstrologerColor(name);
  };

  const renderCompletionBar = (rate: number) => {
    const filledChars = Math.round(rate / 10);
    const emptyChars = 10 - filledChars;
    const barStr = '█'.repeat(filledChars) + '░'.repeat(emptyChars);
    return (
      <div className="flex items-center gap-2 font-mono text-[12px]">
        <span className="text-[--accent-primary] tracking-tight">{barStr}</span>
        <span className="text-[--text-primary] font-medium">{rate}%</span>
      </div>
    );
  };

  const getLabel = (type: string) => {
    return CONSULTATION_TYPES.find((t) => t.value === type)?.label || type;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-24 text-[14px] text-[--text-secondary] font-mono">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-[--accent-primary]" /> Loading analytics dashboard...
      </div>
    );
  }

  // Active astrologers list from leaderboard
  const astrologersList = stats?.astrologerLeaderboard || [];

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Analytics"
        description="Monitor business revenue and consultation profiles."
      />

      {/* Row 1: Stat Cards (All-time totals) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Clients"
          value={stats?.totalClients || 0}
          delta={{ value: `+${stats?.totalClientsThisMonth || 0}`, isPositive: true, text: 'this month' }}
        />
        <StatCard
          label="All-Time Consultations"
          value={stats?.allTimeConsultations || 0}
          delta={{ value: 'Active', isPositive: true, text: 'total sessions logged' }}
        />
        <StatCard
          label="All-Time Revenue"
          value={`₹${(stats?.allTimeRevenue || 0).toLocaleString('en-IN')}`}
          delta={{ value: 'Paid', isPositive: true, text: 'completed consultations' }}
          highlightAmber={true}
        />
        <StatCard
          label="Upcoming Sessions"
          value={stats?.upcomingNext7Days || 0}
          delta={{ value: 'Scheduled', isPositive: true, text: 'next 7 days' }}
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
              Monthly breakdown of completed consultation earnings (INR)
            </span>
          </div>
          <div className="h-[300px] w-full">
            {!isMounted ? (
              <div className="h-full flex items-center justify-center text-[12px] text-[--text-muted] font-mono">
                Loading Chart...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats?.revenueByMonth || []} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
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
                <BarChart data={mappedTypeData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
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

      {/* Row 3: Astrologer Performance Table */}
      <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 mb-8">
        <div className="mb-6">
          <h3 className="text-[14px] font-semibold text-[--text-primary] tracking-tight">
            Astrologer Performance
          </h3>
          <span className="text-[11px] text-[--text-muted]">
            Revenue and session breakdown by practitioner
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[--border-subtle] h-10 text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary] bg-[--bg-surface]">
                <th className="pl-4 font-medium">Astrologer</th>
                <th className="font-medium text-center">Sessions</th>
                <th className="font-medium text-right">Revenue</th>
                <th className="font-medium text-right">Avg per Session</th>
                <th className="font-medium pl-6">Completion Rate</th>
                <th className="pr-4 font-medium text-right">Top Client Type</th>
              </tr>
            </thead>
            <tbody>
              {astrologersList.map((astro: any, idx: number) => {
                const isTop = idx === 0; // The list is sorted by totalRevenue descending
                return (
                  <tr
                    key={astro.id}
                    className={`border-b border-[--border-subtle] h-14 text-[13px] hover:bg-[--bg-elevated] transition-colors ${
                      isTop ? 'border-l-2 border-l-[--accent-amber]' : ''
                    }`}
                  >
                    {/* Astrologer Identity */}
                    <td className="pl-4">
                      <div className="flex items-center gap-3">
                        <AstrologerAvatar name={astro.name} size={32} />
                        <div>
                          <div className="font-semibold text-[--text-primary]">{astro.name}</div>
                          <span className="inline-block px-1.5 py-0.5 rounded-[4px] text-[10px] font-medium bg-[--bg-overlay] border border-[--border-subtle] text-[--text-secondary] mt-0.5">
                            {astro.specialization}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Sessions Count */}
                    <td className="text-center font-bold font-mono text-[--text-primary]">
                      {astro.totalSessions}
                    </td>

                    {/* Revenue */}
                    <td className="text-right font-semibold font-mono text-[--accent-primary]">
                      {formatCurrency(astro.totalRevenue)}
                    </td>

                    {/* Avg per Session */}
                    <td className="text-right font-mono text-[--text-muted]">
                      {formatCurrency(astro.avgPerSession)}
                    </td>

                    {/* Completion Rate */}
                    <td className="pl-6">
                      {renderCompletionBar(astro.completionRate)}
                    </td>

                    {/* Top Client Type */}
                    <td className="pr-4 text-right">
                      {astro.topConsultationType !== '—' ? (
                        <span className="px-2 py-0.5 rounded-[4px] bg-[--bg-overlay] border border-[--border-subtle] text-[11px] text-[--text-secondary]">
                          {getLabel(astro.topConsultationType)}
                        </span>
                      ) : (
                        <span className="text-[--text-muted] font-mono">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Row 4: Monthly Revenue by Astrologer Stacked Area Chart */}
      <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5">
        <div className="mb-6">
          <h3 className="text-[14px] font-semibold text-[--text-primary] tracking-tight">
            Monthly Revenue by Astrologer
          </h3>
          <span className="text-[11px] text-[--text-muted]">
            Multi-practitioner revenue breakdown over the last 6 months (INR)
          </span>
        </div>

        <div className="h-[350px] w-full">
          {!isMounted || stackedRevenueData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-[12px] text-[--text-muted] font-mono">
              Loading Stacked Chart...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stackedRevenueData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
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
                  formatter={(value: any) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
                />
                <Legend iconSize={10} wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                
                {stats.astrologerLeaderboard.map((astro: any) => (
                  <Area
                    key={astro.id}
                    type="monotone"
                    dataKey={astro.name}
                    stackId="1"
                    stroke={getAstroColor(astro.name)}
                    fill={getAstroColor(astro.name)}
                    fillOpacity={0.4}
                    strokeWidth={1.5}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
