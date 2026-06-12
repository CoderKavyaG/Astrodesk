'use client';

import React, { useState, useEffect } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import AstrologerAvatar from '@/components/astrologers/AstrologerAvatar';
import { Loader2, Plus, Sparkles, UserPlus } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import Badge from '@/components/ui/Badge';

import { apiCache } from '@/lib/cache';

export default function AstrologersPage() {
  const [astrologers, setAstrologers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // New Astrologer Form States
  const [name, setName] = useState('');
  const [specialization, setSpecialization] = useState('Vedic');
  const [experience, setExperience] = useState(5);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function loadAstrologers() {
    try {
      const res = await fetch('/api/astrologers');
      if (!res.ok) throw new Error('Failed to fetch astrologers');
      const data = await res.json();
      setAstrologers(data);
      apiCache.set('astrologers', data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const cached = apiCache.get('astrologers');
    if (cached) {
      setAstrologers(cached);
      setLoading(false);
    }
    loadAstrologers();
  }, []);

  const handleAddAstrologer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Name is required');
      return;
    }

    setIsSaving(true);
    const payload = {
      name,
      specialization,
      experience: Number(experience),
      phone: phone || null,
      email: email || null,
      bio: bio || null,
    };

    try {
      const res = await fetch('/api/astrologers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to save astrologer');
      }

      setIsDrawerOpen(false);
      apiCache.clear();
      setName('');
      setSpecialization('Vedic');
      setExperience(5);
      setPhone('');
      setEmail('');
      setBio('');

      loadAstrologers();
    } catch (err: any) {
      alert(err.message || 'Error saving astrologer');
    } finally {
      setIsSaving(false);
    }
  };

  // Computations
  const activeCount = astrologers.filter((a) => a.isActive).length;
  const totalConsultations = astrologers.reduce((acc, a) => acc + (a._count?.consultations || 0), 0);
  const combinedRevenue = astrologers.reduce((acc, a) => acc + (a.totalRevenue || 0), 0);

  // Leaderboard sorting (active astrologers sorted by revenue descending)
  const leaderboard = [...astrologers]
    .filter((a) => a.isActive)
    .sort((a, b) => b.totalRevenue - a.totalRevenue);

  return (
    <div className="flex flex-col relative min-h-full">
      <PageHeader title="Astrologers" description="Manage your practitioner team and check work allocations.">
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="bg-[--accent-primary] hover:bg-[--accent-primary-hover] text-white h-8 px-4 text-[13px] font-medium rounded-[--radius-sm] transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-[--accent-glow] focus-visible:outline-none cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Astrologer
        </button>
      </PageHeader>

      {loading ? (
        <div className="flex items-center justify-center p-24 text-[14px] text-[--text-secondary] font-mono">
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-[--accent-primary]" /> Loading practitioners...
        </div>
      ) : (
        <>
          {/* Stats Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 h-[120px] flex flex-col justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary]">
                Active Astrologers
              </span>
              <div className="text-[26px] font-mono font-medium text-[--text-primary] leading-none my-1">
                {activeCount}
              </div>
              <span className="text-[11px] text-[--text-muted]">
                Out of {astrologers.length} total team members
              </span>
            </div>

            <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 h-[120px] flex flex-col justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary]">
                Total Consultations
              </span>
              <div className="text-[26px] font-mono font-medium text-[--text-primary] leading-none my-1">
                {totalConsultations}
              </div>
              <span className="text-[11px] text-[--text-muted]">
                Assigned sessions overall
              </span>
            </div>

            <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 h-[120px] flex flex-col justify-between border-l-2 border-l-[--accent-amber]">
              <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary]">
                Combined Revenue
              </span>
              <div className="text-[26px] font-mono font-medium text-[--text-primary] leading-none my-1">
                {formatCurrency(combinedRevenue)}
              </div>
              <span className="text-[11px] text-[--text-muted]">
                Paid consultation earnings
              </span>
            </div>
          </div>

          {/* Main layout: Grid + Leaderboard */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Left Column (65% team grid) */}
            <div className="lg:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {astrologers.map((astro) => (
                  <div
                    key={astro.id}
                    className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 transition-all duration-300 hover:border-[--border-default] hover:bg-[--bg-elevated] flex flex-col justify-between min-h-[220px]"
                  >
                    <div>
                      {/* Top Row: Avatar + Name + Specialization */}
                      <div className="flex items-center gap-3 mb-3">
                        <AstrologerAvatar name={astro.name} size={48} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-[15px] font-semibold text-[--text-primary] truncate">
                              {astro.name}
                            </h3>
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                astro.isActive ? 'bg-[--success]' : 'bg-[--text-muted]'
                              }`}
                            />
                          </div>
                          <div className="mt-1">
                            <Badge>{astro.specialization}</Badge>
                          </div>
                        </div>
                      </div>

                      {/* Exp Row */}
                      <div className="text-[12px] text-[--text-secondary] font-medium mb-3">
                        {astro.experience} years experience
                      </div>

                      {/* Bio row */}
                      {astro.bio && (
                        <p className="text-[13px] text-[--text-secondary] leading-relaxed line-clamp-2 mb-4">
                          {astro.bio}
                        </p>
                      )}
                    </div>

                    {/* Stats split row */}
                    <div className="border-t border-[--border-subtle] pt-3 flex items-center justify-between text-[11px] text-[--text-muted] font-mono">
                      <div>
                        Sessions:{' '}
                        <span className="text-[--text-primary] font-semibold">
                          {astro._count?.consultations || 0}
                        </span>
                      </div>
                      <div className="text-[--border-default]">|</div>
                      <div>
                        Revenue:{' '}
                        <span className="text-[--text-primary] font-semibold">
                          {formatCurrency(astro.totalRevenue || 0)}
                        </span>
                      </div>
                      <div className="text-[--border-default]">|</div>
                      <div>
                        Avg:{' '}
                        <span className="text-[--text-primary] font-semibold">
                          {formatCurrency(astro.avgPerSession || 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column (35% Leaderboard) */}
            <div className="lg:col-span-1 bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5">
              <span className="text-[10px] font-semibold tracking-widest text-[--text-secondary] uppercase block mb-4">
                Performance Ranking
              </span>
              
              <div className="space-y-3">
                {leaderboard.map((astro, idx) => {
                  const isTopRanked = idx === 0;
                  return (
                    <div
                      key={astro.id}
                      className={`flex items-center justify-between p-3 rounded-[--radius-sm] border border-[--border-subtle] transition-all bg-[--bg-overlay] ${
                        isTopRanked ? 'border-l-2 border-l-[--accent-amber]' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-[13px] font-mono font-medium text-[--text-muted] w-4 text-center">
                          {idx + 1}
                        </span>
                        <AstrologerAvatar name={astro.name} size={32} />
                        <div className="min-w-0">
                          <span className="text-[13px] font-medium text-[--text-primary] truncate block">
                            {astro.name}
                          </span>
                          <span className="text-[11px] text-[--text-muted] block">
                            {astro.specialization}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[13px] font-mono font-semibold text-[--accent-primary]">
                          {formatCurrency(astro.totalRevenue)}
                        </span>
                        <span className="text-[10px] text-[--text-muted] block font-mono">
                          {astro._count?.consultations || 0} sessions
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Slide-over Add Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end">
          <div className="fixed inset-0 cursor-default" onClick={() => setIsDrawerOpen(false)} />
          <form
            onSubmit={handleAddAstrologer}
            className="w-full max-w-md bg-[--bg-surface] border-l border-[--border-subtle] h-screen p-6 relative flex flex-col justify-between shadow-[0_20px_60px_rgba(0,0,0,0.5)] animate-slide-in overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[--border-subtle] mb-6">
                <h3 className="text-[16px] font-semibold text-[--text-primary]">
                  Add Astrologer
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
                    Full Name <span className="text-[--error]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="E.g. Pandit Ramesh Joshi"
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Specialization
                  </label>
                  <select
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]"
                  >
                    <option value="Vedic">Vedic</option>
                    <option value="KP System">KP System</option>
                    <option value="Numerology">Numerology</option>
                    <option value="Tarot">Tarot</option>
                    <option value="Vastu">Vastu</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    value={experience}
                    onChange={(e) => setExperience(Number(e.target.value))}
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="E.g. +91 98100 12345"
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="E.g. ramesh@astrodesk.in"
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 focus:outline-none focus:border-[--accent-primary]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium uppercase text-[--text-secondary] block mb-1">
                    Biography / Background
                  </label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Brief bio or details about specialization focus..."
                    rows={4}
                    className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] p-3 focus:outline-none focus:border-[--accent-primary] resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[--border-subtle] flex items-center justify-end gap-3 mt-8">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                disabled={isSaving}
                className="text-[--text-secondary] hover:text-[--text-primary] text-[13px] h-8 px-4 font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="bg-[--accent-primary] hover:bg-[--accent-primary-hover] text-white h-8 px-4 text-[13px] font-medium rounded-[--radius-sm] flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {isSaving && <Loader2 className="w-3 h-3 animate-spin" />}
                Add Practitioner
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
