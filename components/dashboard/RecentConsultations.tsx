import React from 'react';
import Link from 'next/link';
import { Consultation } from '@/types';
import { formatDate, formatCurrency } from '@/lib/utils';
import { CONSULTATION_TYPES } from '@/lib/constants';
import Badge from '@/components/ui/Badge';

interface RecentConsultationsProps {
  consultations: Consultation[];
  loading?: boolean;
}

export default function RecentConsultations({ consultations, loading = false }: RecentConsultationsProps) {
  const getLabel = (type: string) => {
    return CONSULTATION_TYPES.find((t) => t.value === type)?.label || type;
  };

  return (
    <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[14px] font-semibold text-[--text-primary] tracking-tight">
          Recent Consultations
        </h2>
        <Link
          href="/consultations"
          className="text-[12px] text-[--accent-primary] hover:text-[--accent-primary-hover] font-medium"
        >
          View Log
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="h-full flex items-center justify-center text-[13px] text-[--text-muted] font-mono">
            Loading...
          </div>
        ) : consultations.length === 0 ? (
          <div className="h-full flex items-center justify-center text-[13px] text-[--text-muted]">
            No recent consultations.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[--border-subtle] h-8 text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary]">
                  <th className="pb-2 font-medium">Client</th>
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {consultations.slice(0, 8).map((session) => (
                  <tr
                    key={session.id}
                    className="border-b border-[--border-subtle] h-11 text-[13px] hover:bg-[--bg-elevated] transition-colors"
                  >
                    <td className="font-medium text-[--text-primary]">
                      {session.client ? (
                        <Link
                          href={`/clients/${session.clientId}`}
                          className="hover:underline hover:text-[--accent-primary]"
                        >
                          {session.client.name}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="text-[--text-secondary]">
                      {getLabel(session.type)}
                    </td>
                    <td className="text-[--text-secondary] font-mono">
                      {formatDate(session.scheduledAt)}
                    </td>
                    <td>
                      <Badge variant={session.status as any}>
                        {session.status}
                      </Badge>
                    </td>
                    <td className="text-right font-mono text-[--text-primary]">
                      {formatCurrency(session.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
