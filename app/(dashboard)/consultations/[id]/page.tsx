'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Calendar, Clock, DollarSign, CreditCard, Award, FileText, CheckCircle, Check, Loader2, Sparkles, CalendarDays } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Badge from '@/components/ui/Badge';
import { Consultation } from '@/types';
import { CONSULTATION_TYPES } from '@/lib/constants';
import { formatDateTime, formatCurrency } from '@/lib/utils';

export default function ConsultationDetail({ params }: { params: { id: string } }) {
  const router = useRouter();

  // Mock consultation details before API integration
  const [session, setSession] = useState<Consultation>({
    id: params.id,
    clientId: 'c1',
    client: {
      id: 'c1',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@example.com',
      phone: '+91 98765 43210',
      zodiacSign: 'Aries',
    },
    type: 'birth-chart',
    status: 'scheduled',
    scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    durationMinutes: 60,
    amount: 1500,
    paid: false,
    sessionNotes: '',
    remedies: '',
    followUpDate: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const [notes, setNotes] = useState(session.sessionNotes || '');
  const [remedies, setRemedies] = useState(session.remedies || '');
  const [followUp, setFollowUp] = useState(session.followUpDate ? new Date(session.followUpDate).toISOString().split('T')[0] : '');

  // Saving states for visual feedback
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [isSavingRemedies, setIsSavingRemedies] = useState(false);
  const [isSavingFollowUp, setIsSavingFollowUp] = useState(false);

  const getLabel = (type: string) => {
    return CONSULTATION_TYPES.find((t) => t.value === type)?.label || type;
  };

  const markCompleted = () => {
    setSession((prev) => ({ ...prev, status: 'completed' }));
    alert('Consultation status updated to Completed!');
  };

  const markPaid = () => {
    setSession((prev) => ({ ...prev, paid: true }));
    alert('Payment status updated to Paid!');
  };

  // Auto-save simulations on blur
  const handleBlurNotes = () => {
    if (notes === session.sessionNotes) return;
    setIsSavingNotes(true);
    setTimeout(() => {
      setSession((prev) => ({ ...prev, sessionNotes: notes }));
      setIsSavingNotes(false);
    }, 800);
  };

  const handleBlurRemedies = () => {
    if (remedies === session.remedies) return;
    setIsSavingRemedies(true);
    setTimeout(() => {
      setSession((prev) => ({ ...prev, remedies }));
      setIsSavingRemedies(false);
    }, 800);
  };

  const handleFollowUpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setFollowUp(val);
    setIsSavingFollowUp(true);
    setTimeout(() => {
      setSession((prev) => ({ ...prev, followUpDate: val ? new Date(val).toISOString() : null }));
      setIsSavingFollowUp(false);
    }, 800);
  };

  return (
    <div className="flex flex-col relative min-h-full">
      {/* Back button */}
      <Link
        href="/consultations"
        className="inline-flex items-center gap-1 text-[13px] text-[--text-secondary] hover:text-[--text-primary] mb-6 transition-colors select-none w-fit"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Consultations
      </Link>

      <PageHeader
        title={`Session Details`}
        description={`Manage consultation session notes and remedies for ${session.client?.name}`}
      />

      {/* Top Section — Consultation metadata card */}
      <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[--border-subtle] mb-6">
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold tracking-wider text-[--text-muted] uppercase block mb-1">
              Client Profile
            </span>
            {session.client ? (
              <Link
                href={`/clients/${session.clientId}`}
                className="text-[18px] font-semibold text-[--text-primary] hover:underline hover:text-[--accent-primary]"
              >
                {session.client.name}
              </Link>
            ) : (
              <span className="text-[18px] font-semibold text-[--text-primary]">
                Unknown Client
              </span>
            )}
            <span className="text-[12px] text-[--text-secondary] mt-0.5">
              Phone: {session.client?.phone} • Zodiac:{' '}
              {session.client?.zodiacSign || '—'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {session.status === 'scheduled' && (
              <button
                onClick={markCompleted}
                className="bg-[--accent-primary] hover:bg-[--accent-primary-hover] text-white h-8 px-4 text-[13px] font-medium rounded-[--radius-sm] transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-[--accent-glow] focus-visible:outline-none cursor-pointer"
              >
                <CheckCircle className="w-4 h-4" />
                Mark as Completed
              </button>
            )}
            {!session.paid && (
              <button
                onClick={markPaid}
                className="border border-[--border-subtle] hover:border-[--border-default] hover:bg-[--bg-elevated] text-[--text-primary] h-8 px-4 text-[13px] font-medium rounded-[--radius-sm] transition-all focus-visible:ring-2 focus-visible:ring-[--accent-glow] focus-visible:outline-none cursor-pointer"
              >
                Mark as Paid
              </button>
            )}
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-[13px]">
          <div>
            <span className="text-[11px] font-medium uppercase text-[--text-muted] tracking-wider block mb-1">
              Type
            </span>
            <span className="px-2 py-0.5 rounded-[4px] bg-[--bg-overlay] border border-[--border-subtle] text-[11px] font-medium text-[--text-secondary]">
              {getLabel(session.type)}
            </span>
          </div>

          <div>
            <span className="text-[11px] font-medium uppercase text-[--text-muted] tracking-wider block mb-1">
              Date & Time
            </span>
            <span className="font-mono text-[--text-primary]">
              {formatDateTime(session.scheduledAt)}
            </span>
          </div>

          <div>
            <span className="text-[11px] font-medium uppercase text-[--text-muted] tracking-wider block mb-1">
              Duration
            </span>
            <span className="font-mono text-[--text-primary]">
              {session.durationMinutes} minutes
            </span>
          </div>

          <div>
            <span className="text-[11px] font-medium uppercase text-[--text-muted] tracking-wider block mb-1">
              Financial
            </span>
            <span className="font-mono text-[--text-primary]">
              {formatCurrency(session.amount)}{' '}
              {session.paid ? (
                <span className="text-[10px] text-[#4CAF7D] bg-[rgba(76,175,125,0.12)] px-1 rounded-[4px] ml-1">
                  Paid
                </span>
              ) : (
                <span className="text-[10px] text-[#E05555] bg-[rgba(224,85,85,0.12)] px-1 rounded-[4px] ml-1">
                  Unpaid
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Section — Session Notes & Remedies */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Session Notes */}
        <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3 select-none">
            <span className="text-[11px] font-semibold text-[--text-secondary] uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[--text-muted]" /> Session Notes
            </span>
            <div className="flex items-center gap-1 min-h-[14px]">
              {isSavingNotes ? (
                <span className="text-[10px] text-[--text-muted] font-mono flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" /> Saving...
                </span>
              ) : session.sessionNotes ? (
                <span className="text-[10px] text-[#4CAF7D] font-mono flex items-center gap-0.5">
                  <Check className="w-3 h-3" /> Saved on blur
                </span>
              ) : null}
            </div>
          </div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={handleBlurNotes}
            placeholder="Type detailed birth chart readings, planetary transits, and discussion outcomes..."
            rows={10}
            className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] p-3 text-[--text-primary] placeholder-[--text-muted] focus:outline-none focus:border-[--accent-primary] focus:ring-2 focus:ring-[--accent-glow] transition-all resize-none"
          />
        </div>

        {/* Remedies Prescribed */}
        <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3 select-none">
            <span className="text-[11px] font-semibold text-[--text-secondary] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[--accent-amber]" /> Remedies Prescribed
            </span>
            <div className="flex items-center gap-1 min-h-[14px]">
              {isSavingRemedies ? (
                <span className="text-[10px] text-[--text-muted] font-mono flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" /> Saving...
                </span>
              ) : session.remedies ? (
                <span className="text-[10px] text-[#4CAF7D] font-mono flex items-center gap-0.5">
                  <Check className="w-3 h-3" /> Saved on blur
                </span>
              ) : null}
            </div>
          </div>
          <textarea
            value={remedies}
            onChange={(e) => setRemedies(e.target.value)}
            onBlur={handleBlurRemedies}
            placeholder="List prescribed donations, gemstones, mantras, or fasts..."
            rows={10}
            className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] p-3 text-[--text-primary] placeholder-[--text-muted] focus:outline-none focus:border-[--accent-primary] focus:ring-2 focus:ring-[--accent-glow] transition-all resize-none"
          />
        </div>
      </div>

      {/* Follow-up date picker section */}
      <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 mt-6 w-full max-w-sm">
        <div className="flex items-center justify-between mb-3 select-none">
          <span className="text-[11px] font-semibold text-[--text-secondary] uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[--text-muted]" /> Follow-up Date
          </span>
          <div className="flex items-center gap-1 min-h-[14px]">
            {isSavingFollowUp ? (
              <span className="text-[10px] text-[--text-muted] font-mono flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" /> Saving...
              </span>
            ) : null}
          </div>
        </div>
        <input
          type="date"
          value={followUp}
          onChange={handleFollowUpChange}
          className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[13px] h-9 px-3 text-[--text-primary] focus:outline-none focus:border-[--accent-primary]"
        />
      </div>
    </div>
  );
}
