'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar, Filter, Check, Minus, Search, CalendarDays } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Badge from '@/components/ui/Badge';
import { Consultation } from '@/types';
import { CONSULTATION_TYPES } from '@/lib/constants';
import { formatDate, formatCurrency, formatDateTime } from '@/lib/utils';

export default function ConsultationsLog() {
  const router = useRouter();

  // Filter States
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Mock consultations representing database entries before API integration
  const mockConsultations: Consultation[] = [
    {
      id: '1',
      clientId: 'c1',
      client: { id: 'c1', name: 'Aarav Sharma', email: 'aarav@example.com', phone: '+91 98765 43210', zodiacSign: 'Aries' },
      type: 'birth-chart',
      status: 'scheduled',
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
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
      client: { id: 'c4', name: 'Riya Sen', email: 'riya@example.com', phone: '+91 65432 10987', zodiacSign: 'Cancer' },
      type: 'prashna',
      status: 'cancelled',
      scheduledAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      durationMinutes: 45,
      amount: 800,
      paid: false,
      sessionNotes: null,
      remedies: null,
      followUpDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '5',
      clientId: 'c5',
      client: { id: 'c5', name: 'Kabir Malhotra', email: 'kabir@example.com', phone: '+91 99887 76655', zodiacSign: 'Leo' },
      type: 'remedial',
      status: 'completed',
      scheduledAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      durationMinutes: 60,
      amount: 3500,
      paid: true,
      sessionNotes: 'Rahu dasha remedies recommended.',
      remedies: 'Donate black blanket to the needy.',
      followUpDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  const getLabel = (type: string) => {
    return CONSULTATION_TYPES.find((t) => t.value === type)?.label || type;
  };

  // Filter computations
  const filteredConsultations = mockConsultations.filter((session) => {
    // Status filter
    if (selectedStatus !== 'all' && session.status !== selectedStatus) {
      return false;
    }
    // Type filter
    if (selectedType !== 'all' && session.type !== selectedType) {
      return false;
    }
    // Date range filters
    const scheduledTime = new Date(session.scheduledAt).getTime();
    if (startDate && scheduledTime < new Date(startDate).getTime()) {
      return false;
    }
    if (endDate && scheduledTime > new Date(endDate).getTime() + 24 * 60 * 60 * 1000) {
      return false;
    }
    return true;
  });

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Consultations"
        description="View appointments, manage status states, and session payments."
      />

      {/* Filter Row Section */}
      <div className="flex flex-col gap-4 mb-6 pb-6 border-b border-[--border-subtle]">
        {/* Status tabs */}
        <div className="flex flex-wrap items-center gap-1 bg-[--bg-surface] p-1 border border-[--border-subtle] rounded-[--radius-sm] w-fit">
          {['all', 'scheduled', 'completed', 'cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`text-[12px] font-medium h-7 px-3 rounded-[4px] capitalize transition-all cursor-pointer ${
                selectedStatus === status
                  ? 'bg-[--bg-elevated] text-[--text-primary] border border-[--border-subtle]'
                  : 'text-[--text-secondary] hover:text-[--text-primary]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Dropdowns & Date pickers */}
        <div className="flex flex-wrap items-center gap-4 text-[13px]">
          {/* Type dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[--text-muted] font-medium select-none uppercase text-[10px] tracking-wider">
              Type
            </span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[13px] h-8 px-2 text-[--text-primary] focus:outline-none focus:border-[--accent-primary]"
            >
              <option value="all">All Types</option>
              {CONSULTATION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div className="flex items-center gap-2">
            <span className="text-[--text-muted] font-medium select-none uppercase text-[10px] tracking-wider">
              From
            </span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[13px] h-8 px-2 text-[--text-primary] focus:outline-none focus:border-[--accent-primary]"
            />
          </div>

          {/* End Date */}
          <div className="flex items-center gap-2">
            <span className="text-[--text-muted] font-medium select-none uppercase text-[10px] tracking-wider">
              To
            </span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[13px] h-8 px-2 text-[--text-primary] focus:outline-none focus:border-[--accent-primary]"
            />
          </div>

          {/* Reset Filters */}
          {(selectedStatus !== 'all' || selectedType !== 'all' || startDate || endDate) && (
            <button
              onClick={() => {
                setSelectedStatus('all');
                setSelectedType('all');
                setStartDate('');
                setEndDate('');
              }}
              className="text-[12px] text-[--accent-primary] hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Consultations Table */}
      {filteredConsultations.length === 0 ? (
        <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-12 text-center text-[13px] text-[--text-muted]">
          No consultations matched your filters.
        </div>
      ) : (
        <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[--border-subtle] h-10 text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary] px-6 select-none bg-[--bg-surface]">
                  <th className="pl-6 font-medium">Client</th>
                  <th className="font-medium">Type</th>
                  <th className="font-medium">Scheduled Date</th>
                  <th className="font-medium text-center">Duration</th>
                  <th className="font-medium">Status</th>
                  <th className="font-medium text-right">Amount</th>
                  <th className="font-medium text-center">Paid</th>
                  <th className="pr-6 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredConsultations.map((session) => {
                  const clientName = session.client ? session.client.name : 'Unknown Client';
                  return (
                    <tr
                      key={session.id}
                      className="border-b border-[--border-subtle] h-12 text-[13px] hover:bg-[--bg-elevated] transition-colors group cursor-pointer"
                      onClick={() => router.push(`/consultations/${session.id}`)}
                    >
                      {/* Client Name */}
                      <td className="pl-6 font-medium text-[--text-primary]">
                        {session.client ? (
                          <Link
                            href={`/clients/${session.clientId}`}
                            className="group-hover:underline hover:text-[--accent-primary]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {clientName}
                          </Link>
                        ) : (
                          clientName
                        )}
                      </td>

                      {/* Type */}
                      <td className="text-[--text-secondary]">
                        <span className="px-2 py-0.5 rounded-[4px] bg-[--bg-overlay] border border-[--border-subtle] text-[11px] text-[--text-secondary]">
                          {getLabel(session.type)}
                        </span>
                      </td>

                      {/* Scheduled Date */}
                      <td className="text-[--text-secondary] font-mono">
                        {formatDateTime(session.scheduledAt)}
                      </td>

                      {/* Duration */}
                      <td className="text-center font-mono text-[--text-secondary]">
                        {session.durationMinutes} mins
                      </td>

                      {/* Status */}
                      <td>
                        <Badge variant={session.status as any}>{session.status}</Badge>
                      </td>

                      {/* Amount */}
                      <td className="text-right font-mono text-[--text-primary]">
                        {formatCurrency(session.amount)}
                      </td>

                      {/* Paid Status */}
                      <td className="text-center">
                        <div className="inline-flex items-center justify-center">
                          {session.paid ? (
                            <Check className="w-4 h-4 text-[#4CAF7D]" />
                          ) : (
                            <Minus className="w-4 h-4 text-[--text-muted]" />
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="pr-6 text-right" onClick={(e) => e.stopPropagation()}>
                        <Link
                          href={`/consultations/${session.id}`}
                          className="inline-flex items-center justify-center text-[12px] font-medium text-[--text-secondary] hover:text-[--text-primary] hover:bg-[--bg-overlay] h-7 px-3 rounded-[--radius-sm] border border-[--border-subtle] transition-all"
                        >
                          Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
