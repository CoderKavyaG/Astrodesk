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
  const [session, setSession] = useState<Consultation | null>(null);
  const [loading, setLoading] = useState(true);

  // Field states
  const [notes, setNotes] = useState('');
  const [remedies, setRemedies] = useState('');
  const [followUp, setFollowUp] = useState('');

  // Saving states for visual feedback
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [isSavingRemedies, setIsSavingRemedies] = useState(false);
  const [isSavingFollowUp, setIsSavingFollowUp] = useState(false);

  useEffect(() => {
    async function loadConsultation() {
      try {
        const res = await fetch(`/api/consultations/${params.id}`);
        if (!res.ok) throw new Error('Consultation not found');
        const data: Consultation = await res.json();
        setSession(data);
        setNotes(data.sessionNotes || '');
        setRemedies(data.remedies || '');
        setFollowUp(data.followUpDate ? new Date(data.followUpDate).toISOString().split('T')[0] : '');
      } catch (err) {
        console.error('Failed to load consultation:', err);
      } finally {
        setLoading(false);
      }
    }
    loadConsultation();
  }, [params.id]);

  const getLabel = (type: string) => {
    return CONSULTATION_TYPES.find((t) => t.value === type)?.label || type;
  };

  const updateSession = async (fields: Partial<Consultation>) => {
    try {
      const res = await fetch(`/api/consultations/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(fields),
      });

      if (!res.ok) {
        throw new Error('Failed to update consultation details');
      }

      const updated = await res.json();
      setSession(updated);
      return updated;
    } catch (err) {
      console.error(err);
      alert('Error updating consultation');
    }
  };

  const markCompleted = async () => {
    await updateSession({ status: 'completed' });
    alert('Session marked as completed.');
  };

  const markPaid = async () => {
    await updateSession({ paid: true });
    alert('Session payment marked as paid.');
  };

  // Auto-save simulations on blur
  const handleBlurNotes = async () => {
    if (!session || notes === (session.sessionNotes || '')) return;
    setIsSavingNotes(true);
    await updateSession({ sessionNotes: notes });
    setIsSavingNotes(false);
  };

  const handleBlurRemedies = async () => {
    if (!session || remedies === (session.remedies || '')) return;
    setIsSavingRemedies(true);
    await updateSession({ remedies: remedies });
    setIsSavingRemedies(false);
  };

  const handleFollowUpChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setFollowUp(val);
    setIsSavingFollowUp(true);
    await updateSession({ followUpDate: val ? new Date(val).toISOString() : null });
    setIsSavingFollowUp(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-24 text-[14px] text-[--text-secondary] font-mono">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-[--accent-primary]" /> Loading session details...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center p-24 text-center">
        <h3 className="text-[16px] font-semibold text-[--text-primary]">Session Not Found</h3>
        <p className="text-[14px] text-[--text-secondary] mt-1 mb-6">The requested session record does not exist.</p>
        <Link href="/consultations" className="bg-[--accent-primary] text-white px-4 py-2 text-[13px] font-medium rounded-[--radius-sm]">
          Back to Consultations
        </Link>
      </div>
    );
  }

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
            <span className="text-[12px] text-[--text-secondary] mt-0.5 font-mono">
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
                <span className="text-[10px] text-[#4CAF7D] bg-[rgba(76,175,125,0.12)] px-1.5 py-0.5 rounded-[4px] ml-1.5">
                  Paid
                </span>
              ) : (
                <span className="text-[10px] text-[#E05555] bg-[rgba(224,85,85,0.12)] px-1.5 py-0.5 rounded-[4px] ml-1.5">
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
                  <Check className="w-3 h-3" /> Saved to DB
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
                  <Check className="w-3 h-3" /> Saved to DB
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
