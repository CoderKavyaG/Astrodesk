'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Calendar, Mail, Phone, MapPin, Briefcase, Plus, ExternalLink, CalendarDays, Clock, Loader2 } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Badge from '@/components/ui/Badge';
import AstrologerAvatar from '@/components/ui/AstrologerAvatar';
import { Client, Consultation } from '@/types';
import { ZODIAC_SIGNS, CONSULTATION_TYPES } from '@/lib/constants';
import { formatDate, formatCurrency, formatDateTime } from '@/lib/utils';
import { apiCache } from '@/lib/cache';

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
            {session.astrologer && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] bg-[--bg-overlay] border border-[--border-subtle] text-[11px] text-[--text-primary]">
                <AstrologerAvatar name={session.astrologer.name} size={20} />
                <span>{session.astrologer.name.split(' ')[0]}</span>
              </div>
            )}
            <Badge variant={session.status as any}>{session.status}</Badge>
            {session.paid ? (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-[4px] bg-[rgba(76,175,125,0.12)] text-[#4CAF7D]">
                Paid
              </span>
            ) : (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-[4px] bg-[rgba(224,85,85,0.12)] text-[#E05555]">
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

        {/* Row 3: Session Notes */}
        {session.sessionNotes && (
          <div className="mb-3">
            <p className={`text-[13px] text-[--text-secondary] leading-relaxed ${isExpanded ? '' : 'line-clamp-2'}`}>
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

        {/* Remedies */}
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
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // New Consultation Form states
  const [astrologers, setAstrologers] = useState<any[]>([]);
  const [newType, setNewType] = useState('birth-chart');
  const [newAstrologerId, setNewAstrologerId] = useState('');
  const [newScheduledAt, setNewScheduledAt] = useState('');
  const [newDuration, setNewDuration] = useState(60);
  const [newAmount, setNewAmount] = useState('');
  const [newSessionNotes, setNewSessionNotes] = useState('');
  const [newRemedies, setNewRemedies] = useState('');
  const [newFollowUpDate, setNewFollowUpDate] = useState('');
  const [newPaid, setNewPaid] = useState(false);
  const [isSavingConsultation, setIsSavingConsultation] = useState(false);
  
  async function loadClientDetails() {
    try {
      const res = await fetch(`/api/clients/${params.id}`);
      if (!res.ok) throw new Error('Client not found');
      const data = await res.json();
      setClient(data);
      apiCache.set(`client-${params.id}`, data);
    } catch (err) {
      console.error('Failed to load client details:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const cached = apiCache.get(`client-${params.id}`);
    if (cached) {
      setClient(cached);
      setLoading(false);
    }
    loadClientDetails();
  }, [params.id]);

  useEffect(() => {
    async function loadActiveAstrologers() {
      try {
        const res = await fetch('/api/astrologers');
        if (res.ok) {
          const data = await res.json();
          const active = data.filter((a: any) => a.isActive);
          setAstrologers(active);
          if (active.length > 0) {
            setNewAstrologerId(active[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load active astrologers list:', err);
      }
    }
    loadActiveAstrologers();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      if (searchParams.get('addConsultation') === 'true') {
        setIsDrawerOpen(true);
      }
    }
  }, []);

  const handleAddConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScheduledAt) {
      alert('Scheduled Date & Time is required');
      return;
    }

    setIsSavingConsultation(true);
    const payload = {
      clientId: params.id,
      astrologerId: newAstrologerId || null,
      type: newType,
      scheduledAt: new Date(newScheduledAt).toISOString(),
      durationMinutes: Number(newDuration),
      amount: newAmount ? Number(newAmount) : null,
      paid: newPaid,
      sessionNotes: newSessionNotes || null,
      remedies: newRemedies || null,
      followUpDate: newFollowUpDate ? new Date(newFollowUpDate).toISOString() : null,
    };

    try {
      const res = await fetch('/api/consultations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to save consultation');
      }

      setIsDrawerOpen(false);
      apiCache.clear();
      // Reset form fields
      setNewType('birth-chart');
      if (astrologers.length > 0) {
        setNewAstrologerId(astrologers[0].id);
      } else {
        setNewAstrologerId('');
      }
      setNewScheduledAt('');
      setNewDuration(60);
      setNewAmount('');
      setNewSessionNotes('');
      setNewRemedies('');
      setNewFollowUpDate('');
      setNewPaid(false);

      // Reload client details to pull the new consultation in history
      loadClientDetails();
    } catch (err: any) {
      alert(err.message || 'Something went wrong while saving consultation');
    } finally {
      setIsSavingConsultation(false);
    }
  };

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

  if (loading) {
    return (
      <div className="flex items-center justify-center p-24 text-[14px] text-[--text-secondary] font-mono">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-[--accent-primary]" /> Loading client details...
      </div>
    );
  }

  if (!client) {
    return (
      <div className="flex flex-col items-center justify-center p-24 text-center">
        <h3 className="text-[16px] font-semibold text-[--text-primary]">Client Not Found</h3>
        <p className="text-[14px] text-[--text-secondary] mt-1 mb-6">The requested client record does not exist.</p>
        <Link href="/clients" className="bg-[--accent-primary] text-white px-4 py-2 text-[13px] font-medium rounded-[--radius-sm]">
          Back to Clients
        </Link>
      </div>
    );
  }

  const tags = JSON.parse(client.tags || '[]');
  const zodiac = getZodiacDetails(client.zodiacSign);
  const history = client.consultations || [];

  // Calculate LTV
  const ltv = history
    ? history
        .filter((c) => c.paid)
        .reduce((sum, c) => sum + (c.amount || 0), 0)
    : 0;

  // Find Assigned Astrologer (one with most consultations)
  let assignedAstrologer: { name: string; specialization: string } | null = null;
  if (history && history.length > 0) {
    const counts: Record<string, { count: number; name: string; specialization: string }> = {};
    history.forEach((c) => {
      if (c.astrologer) {
        const id = c.astrologer.id;
        if (!counts[id]) {
          counts[id] = { count: 0, name: c.astrologer.name, specialization: c.astrologer.specialization };
        }
        counts[id].count += 1;
      }
    });

    let maxCount = 0;
    for (const key in counts) {
      if (Object.prototype.hasOwnProperty.call(counts, key)) {
        const val = counts[key];
        if (val.count > maxCount) {
          maxCount = val.count;
          assignedAstrologer = { name: val.name, specialization: val.specialization };
        }
      }
    }
  }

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
            <div className="w-16 h-16 rounded-full bg-[--bg-overlay] border border-[--border-subtle] flex items-center justify-center mb-4">
              <span className="text-[20px] font-semibold text-[--accent-primary]">
                {getInitials(client.name)}
              </span>
            </div>
            <h2 className="text-[20px] font-semibold text-[--text-primary] tracking-tight mb-1">
              {client.name}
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
              <span className="text-[--text-secondary] select-none">Phone</span>
              <span className="font-mono text-[--text-primary]">{client.phone}</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-[--border-subtle] last:border-0">
              <span className="text-[--text-secondary] select-none">Email</span>
              <span className="text-[--text-primary] truncate max-w-[150px]">
                {client.email || '—'}
              </span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-[--border-subtle] last:border-0">
              <span className="text-[--text-secondary] select-none">DOB</span>
              <span className="font-mono text-[--text-primary]">
                {formatDate(client.dateOfBirth)}
              </span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-[--border-subtle] last:border-0">
              <span className="text-[--text-secondary] select-none">Birth Place</span>
              <span className="text-[--text-primary] truncate max-w-[150px]">
                {client.birthPlace || '—'}
              </span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-[--border-subtle] last:border-0">
              <span className="text-[--text-secondary] select-none">Zodiac</span>
              <span className="text-[--text-primary]">
                {zodiac ? `${zodiac.symbol} ${zodiac.name}` : client.zodiacSign || '—'}
              </span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-[--border-subtle] last:border-0">
              <span className="text-[--text-secondary] select-none">Occupation</span>
              <span className="text-[--text-primary]">{client.occupation || '—'}</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-[--border-subtle] last:border-0">
              <span className="text-[--text-secondary] select-none font-medium text-[--text-primary]">Lifetime Value</span>
              <span className="font-semibold text-[--accent-amber] font-mono">{formatCurrency(ltv)}</span>
            </div>
          </div>

          {/* Assigned Astrologer Section */}
          <div className="mt-6 pt-5 border-t border-[--border-subtle]">
            <span className="text-[10px] font-semibold tracking-wider text-[--text-secondary] uppercase block mb-3 select-none">
              Assigned Astrologer
            </span>
            {assignedAstrologer ? (
              <div className="flex items-center gap-3 bg-[--bg-overlay] p-3 rounded-[--radius-sm] border border-[--border-subtle]">
                <AstrologerAvatar name={assignedAstrologer.name} size={32} />
                <div>
                  <div className="text-[13px] font-semibold text-[--text-primary]">
                    {assignedAstrologer.name}
                  </div>
                  <span className="inline-block px-1.5 py-0.5 rounded-[4px] text-[10px] font-medium bg-[--bg-surface] border border-[--border-subtle] text-[--text-secondary] mt-0.5">
                    {assignedAstrologer.specialization}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-[12px] text-[--text-muted] italic">No consultations logged yet</p>
            )}
          </div>

          {client.notes && (
            <div className="mt-6 pt-5 border-t border-[--border-subtle]">
              <span className="text-[10px] font-semibold tracking-wider text-[--text-secondary] uppercase block mb-2 select-none">
                General Notes
              </span>
              <p className="text-[13px] text-[--text-secondary] leading-relaxed bg-[--bg-overlay] p-3 rounded-[--radius-sm] border border-[--border-subtle]">
                {client.notes}
              </p>
            </div>
          )}

          <button
            onClick={() => router.push(`/clients/${client.id}/edit`)}
            className="w-full mt-6 border border-[--border-subtle] hover:border-[--border-default] hover:bg-[--bg-elevated] text-[--text-primary] h-9 text-[13px] font-medium rounded-[--radius-sm] transition-all cursor-pointer"
          >
            Edit Client Info
          </button>
        </div>

        {/* Right Column (65% Consultation History) */}
        <div className="lg:col-span-2">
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

          {history.length === 0 ? (
            <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-8 text-center text-[13px] text-[--text-muted]">
              No consultations logged for this client yet.
            </div>
          ) : (
            <div className="flex flex-col">
              {history.map((session) => (
                <TimelineItem key={session.id} session={session} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Slide-over Drawer Panel */}
      {isDrawerOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end">
          <div className="fixed inset-0 cursor-default" onClick={() => setIsDrawerOpen(false)} />
          <form
            onSubmit={handleAddConsultation}
            className="w-[480px] max-w-[480px] bg-[--bg-surface] border-l border-[--border-subtle] h-screen p-6 relative flex flex-col justify-between shadow-[0_20px_60px_rgba(0,0,0,0.5)] animate-slide-in overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[--border-subtle] mb-6">
                <h3 className="text-[16px] font-semibold text-[--text-primary]">
                  Add Consultation
                </h3>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="text-[--text-muted] hover:text-[--text-primary] text-[12px] cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Consultation Type
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]"
                  >
                    {CONSULTATION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Assigned Astrologer
                  </label>
                  <select
                    value={newAstrologerId}
                    onChange={(e) => setNewAstrologerId(e.target.value)}
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]"
                  >
                    <option value="">Select Astrologer</option>
                    {astrologers.map((astro) => (
                      <option key={astro.id} value={astro.id}>
                        {astro.name} ({astro.specialization})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Scheduled At
                  </label>
                  <input
                    type="datetime-local"
                    value={newScheduledAt}
                    onChange={(e) => setNewScheduledAt(e.target.value)}
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value))}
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
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Session Notes
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Brief notes for this session..."
                    value={newSessionNotes}
                    onChange={(e) => setNewSessionNotes(e.target.value)}
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] p-2.5 focus:outline-none focus:border-[--accent-primary] resize-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Remedies Prescribed
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Remedies or recommendations..."
                    value={newRemedies}
                    onChange={(e) => setNewRemedies(e.target.value)}
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] p-2.5 focus:outline-none focus:border-[--accent-primary] resize-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Follow-Up Date
                  </label>
                  <input
                    type="date"
                    value={newFollowUpDate}
                    onChange={(e) => setNewFollowUpDate(e.target.value)}
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]"
                  />
                </div>

                <div className="flex items-center gap-2 py-2">
                  <input
                    id="paid-checkbox"
                    type="checkbox"
                    checked={newPaid}
                    onChange={(e) => setNewPaid(e.target.checked)}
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
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                disabled={isSavingConsultation}
                className="text-[--text-secondary] hover:text-[--text-primary] text-[13px] h-8 px-4 font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingConsultation}
                className="bg-[--accent-primary] hover:bg-[--accent-primary-hover] text-white h-8 px-4 text-[13px] font-medium rounded-[--radius-sm] flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {isSavingConsultation && <Loader2 className="w-3 h-3 animate-spin" />}
                Save Consultation
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
