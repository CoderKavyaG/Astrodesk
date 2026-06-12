'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Calendar, Mail, Phone, MapPin, Tag, Briefcase, Plus, UserCircle, Landmark, ExternalLink, CalendarDays, CheckCircle2, XCircle, Clock } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Badge from '@/components/ui/Badge';
import { Client, Consultation } from '@/types';
import { ZODIAC_SIGNS, CONSULTATION_TYPES } from '@/lib/constants';
import { formatDate, formatCurrency, formatDateTime } from '@/lib/utils';

// Timeline Item with expand toggle for notes
function TimelineItem({ session }: { session: Consultation }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getLabel = (type: string) => {
    return CONSULTATION_TYPES.find((t) => t.value === type)?.label || type;
  };

  const isCompleted = session.status === 'completed';
  const isCancelled = session.status === 'cancelled';

  return (
    <div className="relative pl-6 pb-6 last:pb-0">
      {/* Vertical line connector */}
      <div
        className={`absolute left-0 top-1.5 bottom-0 w-0.5 -translate-x-1/2 ${
          isCompleted
            ? 'bg-[--accent-primary]'
            : isCancelled
            ? 'bg-[--error] opacity-30'
            : 'bg-[--border-default] border-dashed border-l'
        }`}
      />

      {/* Timeline indicator node */}
      <div
        className={`absolute left-0 top-1.5 -translate-x-1/2 w-2.5 h-2.5 rounded-full border ${
          isCompleted
            ? 'bg-[--accent-primary] border-[--accent-primary]'
            : isCancelled
            ? 'bg-[--error] border-[--error]'
            : 'bg-[--bg-surface] border-[--border-default]'
        }`}
      />

      <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-4 transition-all duration-300 hover:border-[--border-default]">
        {/* Row 1: Type & Status */}
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-[14px] font-semibold text-[--text-primary]">
            {getLabel(session.type)}
          </h4>
          <div className="flex items-center gap-2">
            <Badge variant={session.status as any}>{session.status}</Badge>
            {session.paid ? (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-[4px] bg-[rgba(76,175,125,0.12)] text-[#4CAF7D] border border-transparent">
                Paid
              </span>
            ) : (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-[4px] bg-[rgba(224,85,85,0.12)] text-[#E05555] border border-transparent">
                Unpaid
              </span>
            )}
          </div>
        </div>

        {/* Row 2: Date & Duration */}
        <div className="flex items-center gap-3 text-[12px] text-[--text-muted] mb-3 font-mono">
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {formatDateTime(session.scheduledAt)}
          </div>
          <div>•</div>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {session.durationMinutes} mins
          </div>
        </div>

        {/* Row 3: Session Notes (expandable) */}
        {session.sessionNotes && (
          <div className="mb-3">
            <p
              className={`text-[13px] text-[--text-secondary] leading-relaxed transition-all ${
                isExpanded ? '' : 'line-clamp-2'
              }`}
            >
              {session.sessionNotes}
            </p>
            {session.sessionNotes.length > 100 && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-[11px] text-[--accent-primary] hover:text-[--accent-primary-hover] mt-1 font-medium cursor-pointer"
              >
                {isExpanded ? 'Show less' : 'Read session notes'}
              </button>
            )}
          </div>
        )}

        {/* Remedies Prescribed */}
        {session.remedies && (
          <div className="mt-2 p-2.5 rounded-[--radius-sm] bg-[--bg-overlay] border border-[--border-subtle] text-[12px]">
            <span className="text-[10px] font-semibold text-[--accent-amber] uppercase tracking-wider block mb-1">
              Remedies Prescribed
            </span>
            <p className="text-[--text-secondary] font-mono leading-relaxed">
              {session.remedies}
            </p>
          </div>
        )}

        {/* Row 4: Amount & Actions */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-[--border-subtle]">
          <span className="text-[12px] text-[--text-muted]">
            Fee:{' '}
            <span className="font-mono text-[--text-primary] text-[13px]">
              {formatCurrency(session.amount)}
            </span>
          </span>
          <Link
            href={`/consultations/${session.id}`}
            className="text-[12px] text-[--text-secondary] hover:text-[--accent-primary] inline-flex items-center gap-1"
          >
            Details <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ClientDetail({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Mock data for initial client details
  const mockClient: Client = {
    id: params.id,
    name: 'Aarav Sharma',
    email: 'aarav.sharma@example.com',
    phone: '+91 98765 43210',
    dateOfBirth: '1990-04-15T08:30:00Z',
    birthPlace: 'Delhi, India',
    zodiacSign: 'Aries',
    occupation: 'Software Engineer',
    notes: 'Aarav has been a recurring client seeking career guidance. Recommended Saturn/Rahu transit corrections. Wants to know timing for purchasing a house.',
    tags: JSON.stringify(['vip', 'repeat']),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const mockConsultations: Consultation[] = [
    {
      id: '1',
      clientId: params.id,
      type: 'birth-chart',
      status: 'completed',
      scheduledAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      durationMinutes: 60,
      amount: 1500,
      paid: true,
      sessionNotes: 'Analyzed natal chart. 10th house is governed by Saturn, currently under positive transits. Suggested changes in career path around mid-2026. Advised to stay patient during early parts of year.',
      remedies: 'Wear red coral on a Tuesday morning after chanting Mars Beej Mantra.',
      followUpDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      clientId: params.id,
      type: 'remedial',
      status: 'completed',
      scheduledAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      durationMinutes: 45,
      amount: 1000,
      paid: true,
      sessionNotes: 'Focused remedial session for Sade Sati concerns. Walked through the remedies including Saturday lighting of mustard oil lamp under peepal tree.',
      remedies: 'Light a mustard oil lamp under a peepal tree on Saturdays at dusk.',
      followUpDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '3',
      clientId: params.id,
      type: 'yearly',
      status: 'scheduled',
      scheduledAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      durationMinutes: 60,
      amount: 2000,
      paid: false,
      sessionNotes: null,
      remedies: null,
      followUpDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const getZodiacDetails = (signName: string | null) => {
    if (!signName) return null;
    return ZODIAC_SIGNS.find((z) => z.name.toLowerCase() === signName.toLowerCase());
  };

  const tags = JSON.parse(mockClient.tags || '[]');
  const zodiac = getZodiacDetails(mockClient.zodiacSign);

  return (
    <div className="flex flex-col relative min-h-full">
      {/* Back link */}
      <Link
        href="/clients"
        className="inline-flex items-center gap-1 text-[13px] text-[--text-secondary] hover:text-[--text-primary] mb-6 transition-colors select-none w-fit"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Clients
      </Link>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column (35% Info Card) */}
        <div className="lg:col-span-1 bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-6 sticky top-6">
          <div className="flex flex-col items-center text-center pb-6 border-b border-[--border-subtle] mb-6">
            {/* Avatar 48px circle */}
            <div className="w-16 h-16 rounded-full bg-[--bg-overlay] border border-[--border-subtle] flex items-center justify-center mb-4">
              <span className="text-[20px] font-semibold text-[--accent-primary]">
                {getInitials(mockClient.name)}
              </span>
            </div>
            <h2 className="text-[20px] font-semibold text-[--text-primary] tracking-tight mb-1">
              {mockClient.name}
            </h2>
            <div className="flex items-center gap-1.5 mt-1">
              {tags.map((tag: string) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-[4px] text-[10px] font-medium bg-[--bg-overlay] border border-[--border-subtle] text-[--text-secondary] capitalize"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Details Row Info */}
          <div className="space-y-4 text-[13px]">
            <div className="flex justify-between items-center py-1.5 border-b border-[--border-subtle] last:border-0">
              <span className="text-[--text-secondary] flex items-center gap-2 select-none">
                <Phone className="w-3.5 h-3.5 text-[--text-muted]" /> Phone
              </span>
              <span className="font-mono text-[--text-primary]">{mockClient.phone}</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-[--border-subtle] last:border-0">
              <span className="text-[--text-secondary] flex items-center gap-2 select-none">
                <Mail className="w-3.5 h-3.5 text-[--text-muted]" /> Email
              </span>
              <span className="text-[--text-primary] truncate max-w-[150px]">
                {mockClient.email || '—'}
              </span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-[--border-subtle] last:border-0">
              <span className="text-[--text-secondary] flex items-center gap-2 select-none">
                <CalendarDays className="w-3.5 h-3.5 text-[--text-muted]" /> DOB
              </span>
              <span className="font-mono text-[--text-primary]">
                {formatDate(mockClient.dateOfBirth)}
              </span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-[--border-subtle] last:border-0">
              <span className="text-[--text-secondary] flex items-center gap-2 select-none">
                <MapPin className="w-3.5 h-3.5 text-[--text-muted]" /> Birth Place
              </span>
              <span className="text-[--text-primary] truncate max-w-[150px]">
                {mockClient.birthPlace || '—'}
              </span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-[--border-subtle] last:border-0">
              <span className="text-[--text-secondary] flex items-center gap-2 select-none">
                <Landmark className="w-3.5 h-3.5 text-[--text-muted]" /> Zodiac
              </span>
              <span className="text-[--text-primary]">
                {zodiac ? `${zodiac.symbol} ${zodiac.name}` : mockClient.zodiacSign || '—'}
              </span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-[--border-subtle] last:border-0">
              <span className="text-[--text-secondary] flex items-center gap-2 select-none">
                <Briefcase className="w-3.5 h-3.5 text-[--text-muted]" /> Occupation
              </span>
              <span className="text-[--text-primary]">{mockClient.occupation || '—'}</span>
            </div>
          </div>

          {/* Client Notes Area */}
          {mockClient.notes && (
            <div className="mt-6 pt-5 border-t border-[--border-subtle]">
              <span className="text-[10px] font-semibold tracking-wider text-[--text-secondary] uppercase block mb-2 select-none">
                General Notes
              </span>
              <p className="text-[13px] text-[--text-secondary] leading-relaxed bg-[--bg-overlay] p-3 rounded-[--radius-sm] border border-[--border-subtle]">
                {mockClient.notes}
              </p>
            </div>
          )}

          {/* Edit Button */}
          <button
            onClick={() => router.push(`/clients/${mockClient.id}/edit`)}
            className="w-full mt-6 border border-[--border-subtle] hover:border-[--border-default] hover:bg-[--bg-elevated] text-[--text-primary] h-9 text-[13px] font-medium rounded-[--radius-sm] transition-all cursor-pointer"
          >
            Edit Client Info
          </button>
        </div>

        {/* Right Column (65% Consultation History) */}
        <div className="lg:col-span-2">
          {/* Header row in history block */}
          <div className="flex items-center justify-between mb-6 pb-2 border-b border-[--border-subtle]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[--text-secondary]">
              Consultation History
            </span>
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="bg-[--accent-primary] hover:bg-[--accent-primary-hover] text-white h-7 px-3 text-[12px] font-medium rounded-[--radius-sm] transition-all flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Consultation
            </button>
          </div>

          {/* Timeline list */}
          {mockConsultations.length === 0 ? (
            <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-8 text-center text-[13px] text-[--text-muted]">
              No consultations logged for this client yet.
            </div>
          ) : (
            <div className="flex flex-col">
              {mockConsultations.map((session) => (
                <TimelineItem key={session.id} session={session} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Slide-over Drawer Backdrop (simple mock implementation) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end transition-opacity">
          <div
            className="fixed inset-0 cursor-default"
            onClick={() => setIsDrawerOpen(false)}
          />
          {/* Drawer Panel content */}
          <div className="w-full max-w-md bg-[--bg-surface] border-l border-[--border-subtle] h-screen p-6 relative flex flex-col justify-between shadow-[0_20px_60px_rgba(0,0,0,0.5)] animate-slide-in overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[--border-subtle] mb-6">
                <h3 className="text-[16px] font-semibold text-[--text-primary]">
                  Add Consultation
                </h3>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="text-[--text-muted] hover:text-[--text-primary] text-[12px] cursor-pointer"
                >
                  Close
                </button>
              </div>

              {/* ConsultationForm mock inside drawer */}
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Consultation Type
                  </label>
                  <select className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]">
                    <option value="birth-chart">Birth Chart</option>
                    <option value="yearly">Yearly Reading</option>
                    <option value="muhurta">Muhurta</option>
                    <option value="prashna">Prashna</option>
                    <option value="remedial">Remedial Session</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Scheduled At
                  </label>
                  <input
                    type="datetime-local"
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    defaultValue="60"
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Amount (INR)
                  </label>
                  <input
                    type="number"
                    placeholder="1500"
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]"
                  />
                </div>

                <div className="flex items-center gap-2 py-2">
                  <input
                    id="paid-checkbox"
                    type="checkbox"
                    className="rounded-[4px] border-[--border-default] bg-[--bg-overlay] w-4 h-4 text-[--accent-primary] focus:ring-[--accent-glow]"
                  />
                  <label htmlFor="paid-checkbox" className="text-[13px] text-[--text-secondary]">
                    Mark as Paid
                  </label>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[--border-subtle] flex items-center justify-end gap-3 mt-8">
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="text-[--text-secondary] hover:text-[--text-primary] text-[13px] h-8 px-4 font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert('Consultation saved successfully');
                  setIsDrawerOpen(false);
                }}
                className="bg-[--accent-primary] hover:bg-[--accent-primary-hover] text-white h-8 px-4 text-[13px] font-medium rounded-[--radius-sm] cursor-pointer"
              >
                Save Consultation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
