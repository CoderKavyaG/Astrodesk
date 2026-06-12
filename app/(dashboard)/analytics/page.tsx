'use client';

import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/dashboard/StatCard';
import { ZODIAC_SIGNS, CONSULTATION_TYPES } from '@/lib/constants';
import { Loader2 } from 'lucide-react';

export default function AnalyticsPage() {
  const [isMounted, setIsMounted] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIsMounted(true);
    async function loadStats() {
      try {
        const res = await fetch('/api/stats');
        if (!res.ok) throw new Error('Failed to fetch analytics stats');
        const data = await res.json();
        setStats(data);
      } catch (err) {
        console.error('Failed to load stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-24 text-[14px] text-[--text-secondary] font-mono">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-[--accent-primary]" /> Loading analytics dashboard...
      </div>
    );
  }

  // Map type data labels
  const mappedTypeData = (stats?.consultationsByType || []).map((item: any) => {
    const match = CONSULTATION_TYPES.find((t) => t.value === item.type);
    return {
      name: item.type,
      label: match ? match.label : item.type,
      count: item.count,
    };
  });

  // Map zodiac data signs
  const sortedZodiacData = (stats?.clientsByZodiac || [])
    .map((item: any) => {
      const match = ZODIAC_SIGNS.find((z) => z.name.toLowerCase() === item.zodiac.toLowerCase());
      return {
        name: item.zodiac,
        symbol: match ? match.symbol : '✨',
        count: item.count,
      };
    })
    .sort((a: any, b: any) => b.count - a.count);

  const maxZodiacCount = Math.max(...sortedZodiacData.map((z: any) => z.count), 1);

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

      {/* Row 3: Consultations by Zodiac Sign (Custom pure Tailwind progress bars) */}
      <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5">
        <div className="mb-6">
          <h3 className="text-[14px] font-semibold text-[--text-primary] tracking-tight">
            Consultations by Zodiac Sign
          </h3>
          <span className="text-[11px] text-[--text-muted]">
            Ranked distribution of client consulting volume by astrological sign
          </span>
        </div>

        {sortedZodiacData.length === 0 ? (
          <div className="text-[13px] text-[--text-muted] py-4">No zodiac sign data available.</div>
        ) : (
          <div className="space-y-4 max-w-3xl">
            {sortedZodiacData.map((item: any) => {
              const percent = (item.count / maxZodiacCount) * 100;
              return (
                <div key={item.name} className="flex items-center gap-4 text-[13px]">
                  {/* Sign Label */}
                  <span className="w-24 font-medium text-[--text-primary] flex items-center gap-2 select-none shrink-0">
                    <span className="text-[15px] text-[--accent-amber] font-mono leading-none">
                      {item.symbol}
                    </span>
                    <span>{item.name}</span>
                  </span>
                  
                  {/* Progress bar track */}
                  <div className="flex-1 h-2.5 bg-[--bg-overlay] rounded-[--radius-sm] overflow-hidden border border-[--border-subtle] relative">
                    <div
                      className="h-full bg-gradient-to-r from-[--accent-primary] to-[#a085ff] rounded-[--radius-sm] transition-all duration-1000 ease-out"
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  {/* Session count */}
                  <span className="w-24 text-right font-mono text-[--text-secondary] shrink-0 text-[12px]">
                    <span className="text-[--text-primary] font-semibold">{item.count}</span> clients
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
