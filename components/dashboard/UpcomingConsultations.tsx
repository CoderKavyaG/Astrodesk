import React from 'react';
import Link from 'next/link';
import { Consultation } from '@/types';
import { formatDateTime } from '@/lib/utils';
import { CONSULTATION_TYPES } from '@/lib/constants';

interface UpcomingConsultationsProps {
  consultations: Consultation[];
  loading?: boolean;
}

export default function UpcomingConsultations({ consultations, loading = false }: UpcomingConsultationsProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const getLabel = (type: string) => {
    return CONSULTATION_TYPES.find((t) => t.value === type)?.label || type;
  };

  const upcoming = consultations
    .filter((session) => session.status === 'scheduled')
    .slice(0, 5);

  return (
    <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[14px] font-semibold text-[--text-primary] tracking-tight">
          Upcoming Consultations
        </h2>
        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded-[4px] bg-[rgba(139,111,245,0.12)] text-[--accent-primary]">
          {upcoming.length} Next
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        {loading ? (
          <div className="h-full flex items-center justify-center text-[13px] text-[--text-muted] font-mono">
            Loading...
          </div>
        ) : upcoming.length === 0 ? (
          <div className="h-full flex items-center justify-center text-[13px] text-[--text-muted] py-12">
            No upcoming sessions.
          </div>
        ) : (
          upcoming.map((session) => {
            const clientName = session.client ? session.client.name : 'Unknown Client';
            const initials = getInitials(clientName);

            return (
              <div
                key={session.id}
                className="flex items-center justify-between p-2 rounded-[--radius-sm] border border-transparent hover:border-[--border-subtle] hover:bg-[--bg-elevated] transition-all"
              >
                <div className="flex items-center gap-3">
                  {/* 32px Avatar circle */}
                  <div className="w-8 h-8 rounded-full bg-[--bg-overlay] flex items-center justify-center border border-[--border-subtle] shrink-0">
                    <span className="text-[12px] font-semibold text-[--accent-primary]">
                      {initials}
                    </span>
                  </div>

                  <div className="flex flex-col min-w-0">
                    <Link
                      href={`/clients/${session.clientId}`}
                      className="text-[13px] font-medium text-[--text-primary] truncate hover:underline hover:text-[--accent-primary]"
                    >
                      {clientName}
                    </Link>
                    <span className="text-[11px] text-[--text-muted] font-mono">
                      {formatDateTime(session.scheduledAt)}
                    </span>
                  </div>
                </div>

                <span className="text-[10px] font-medium px-2 py-0.5 rounded-[4px] bg-[--bg-overlay] text-[--text-secondary] border border-[--border-subtle]">
                  {getLabel(session.type)}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
