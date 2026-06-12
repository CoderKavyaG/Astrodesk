'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, IndianRupee, X, Check, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { CONSULTATION_TYPES } from '@/lib/constants';

interface OverdueFollowUp {
  clientId: string;
  clientName: string;
  followUpDate: string;
  lastConsultationType: string;
}

interface UnpaidSession {
  consultationId: string;
  clientId: string;
  clientName: string;
  type: string;
  amount: number;
  scheduledAt: string;
}

interface RecentCancellation {
  consultationId: string;
  clientId: string;
  clientName: string;
  type: string;
  scheduledAt: string;
}

interface ActionCenterProps {
  actionItems: {
    overdueFollowUps: OverdueFollowUp[];
    unpaidSessions: UnpaidSession[];
    recentCancellations: RecentCancellation[];
  } | null;
  loading: boolean;
  onRefresh: () => void;
}

export default function ActionCenter({ actionItems, loading, onRefresh }: ActionCenterProps) {
  const router = useRouter();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const getLabel = (type: string) => {
    return CONSULTATION_TYPES.find((t) => t.value === type)?.label || type;
  };

  const handleMarkPaid = async (consultationId: string) => {
    setUpdatingId(consultationId);
    try {
      const res = await fetch(`/api/consultations/${consultationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ paid: true }),
      });
      if (res.ok) {
        onRefresh();
      } else {
        console.error('Failed to mark session as paid');
      }
    } catch (error) {
      console.error('Error marking session as paid:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-6 mb-6">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[--text-secondary] mb-4">
          ACTION REQUIRED
        </h3>
        <div className="flex items-center justify-center py-10 text-[13px] text-[--text-muted] font-mono">
          <Loader2 className="w-4 h-4 animate-spin mr-2 text-[--accent-primary]" /> Loading actions...
        </div>
      </div>
    );
  }

  const { overdueFollowUps = [], unpaidSessions = [], recentCancellations = [] } = actionItems || {};
  const totalActions = overdueFollowUps.length + unpaidSessions.length + recentCancellations.length;

  if (totalActions === 0) {
    return (
      <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-6 mb-6">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[--text-secondary] mb-4">
          ACTION REQUIRED
        </h3>
        <div className="border border-dashed border-[--border-subtle] rounded-[--radius-sm] p-6 text-center text-[13px] text-[--text-muted]">
          All clear. No actions pending.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-6 mb-6">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[--text-secondary] mb-4">
        ACTION REQUIRED
      </h3>

      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-[--border-subtle] scrollbar-track-transparent">
        {/* Overdue Follow-ups */}
        {overdueFollowUps.map((item, idx) => (
          <div
            key={`followup-${idx}`}
            className="flex-shrink-0 w-[300px] bg-[rgba(212,168,83,0.06)] border border-[rgba(212,168,83,0.2)] rounded-[--radius-sm] p-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-[--accent-amber]" />
                <span className="text-[13px] font-semibold text-[--text-primary]">
                  Overdue Follow-up
                </span>
              </div>
              <div className="text-[13px] text-[--text-secondary] mb-1 font-medium">
                {item.clientName}
              </div>
              <div className="text-[12px] text-[--text-muted] mb-3">
                Follow-up was due {formatDate(item.followUpDate)}
              </div>
            </div>
            <button
              onClick={() => router.push(`/clients/${item.clientId}?addConsultation=true`)}
              className="w-full text-center bg-[--accent-amber] hover:bg-[--accent-amber-hover] text-black text-[12px] font-semibold py-1.5 px-3 rounded-[--radius-xs] transition-colors cursor-pointer"
            >
              Schedule Now
            </button>
          </div>
        ))}

        {/* Unpaid Sessions */}
        {unpaidSessions.map((item) => (
          <div
            key={`unpaid-${item.consultationId}`}
            className="flex-shrink-0 w-[300px] bg-[--bg-overlay] border border-[--border-subtle] rounded-[--radius-sm] p-4 flex flex-col justify-between hover:border-[--border-default] transition-colors"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <IndianRupee className="w-4 h-4 text-[--accent-primary]" />
                <span className="text-[13px] font-semibold text-[--text-primary]">
                  Unpaid Completed Session
                </span>
              </div>
              <div className="text-[13px] text-[--text-secondary] mb-1 font-medium">
                {item.clientName}
              </div>
              <div className="text-[12px] text-[--text-muted] mb-3">
                {getLabel(item.type)} • ₹{item.amount?.toLocaleString('en-IN') || '0'}
              </div>
            </div>
            <button
              disabled={updatingId === item.consultationId}
              onClick={() => handleMarkPaid(item.consultationId)}
              className="w-full text-center border border-[--accent-primary] hover:bg-[--accent-primary] hover:text-white text-[--accent-primary] text-[12px] font-semibold py-1.5 px-3 rounded-[--radius-xs] transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {updatingId === item.consultationId ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              Mark Paid
            </button>
          </div>
        ))}

        {/* Cancelled / No-show */}
        {recentCancellations.map((item) => (
          <div
            key={`cancel-${item.consultationId}`}
            className="flex-shrink-0 w-[300px] bg-[--bg-overlay] border border-[--border-subtle] rounded-[--radius-sm] p-4 flex flex-col justify-between hover:border-[--border-default] transition-colors"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <X className="w-4 h-4 text-[--error]" />
                <span className="text-[13px] font-semibold text-[--text-primary]">
                  No-show / Cancelled
                </span>
              </div>
              <div className="text-[13px] text-[--text-secondary] mb-1 font-medium">
                {item.clientName}
              </div>
              <div className="text-[12px] text-[--text-muted] mb-3">
                Cancelled on {formatDate(item.scheduledAt)}
              </div>
            </div>
            <button
              onClick={() => router.push(`/clients/${item.clientId}?addConsultation=true`)}
              className="w-full text-center border border-[--border-subtle] hover:border-[--border-default] hover:bg-[--bg-elevated] text-[--text-primary] text-[12px] font-semibold py-1.5 px-3 rounded-[--radius-xs] transition-colors cursor-pointer"
            >
              Reschedule
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
