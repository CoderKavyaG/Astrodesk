'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Plus, UserX, Loader2 } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import AstrologerAvatar from '@/components/ui/AstrologerAvatar';
import { Client } from '@/types';
import { formatDate, formatCurrency } from '@/lib/utils';

import { apiCache } from '@/lib/cache';

export default function ClientList() {
  const router = useRouter();
  const [clients, setClients] = useState<Client[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cached = apiCache.get('clients');
    if (cached) {
      setClients(cached);
      setLoading(false);
    }

    async function loadClients() {
      try {
        const res = await fetch('/api/clients');
        if (!res.ok) throw new Error('Failed to fetch clients');
        const data = await res.json();
        setClients(data);
        apiCache.set('clients', data);
      } catch (err) {
        console.error('Failed to load clients:', err);
      } finally {
        setLoading(false);
      }
    }
    loadClients();
  }, []);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  // Filter logic
  const filteredClients = clients.filter((client) => {
    const query = searchQuery.toLowerCase();
    const nameMatch = client.name.toLowerCase().includes(query);
    const phoneMatch = client.phone.toLowerCase().includes(query);
    return nameMatch || phoneMatch;
  });

  const handleAddClient = () => {
    router.push('/clients/new');
  };

  const parseTags = (tagsStr: string | null): string[] => {
    if (!tagsStr) return [];
    try {
      return JSON.parse(tagsStr);
    } catch {
      return [];
    }
  };

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Clients"
        description={loading ? 'Loading...' : `${clients.length} clients registered in your workspace`}
      >
        <button
          onClick={handleAddClient}
          className="bg-[--accent-primary] hover:bg-[--accent-primary-hover] text-white h-8 px-4 text-[13px] font-medium rounded-[--radius-sm] transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-[--accent-glow] focus-visible:outline-none cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Client
        </button>
      </PageHeader>

      {/* Search Bar */}
      <div className="relative mb-6 w-full max-w-md">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[--text-muted]">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 pl-9 pr-4 text-[--text-primary] placeholder-[--text-muted] focus:outline-none focus:border-[--accent-primary] focus:ring-2 focus:ring-[--accent-glow] transition-all"
        />
      </div>

      {/* Clients Table */}
      {loading ? (
        <div className="flex items-center justify-center p-12 text-[14px] text-[--text-secondary] font-mono">
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-[--accent-primary]" /> Loading clients list...
        </div>
      ) : filteredClients.length === 0 ? (
        <EmptyState
          title="No clients found"
          description={
            searchQuery
              ? `No clients matched your search query "${searchQuery}".`
              : "You don't have any clients registered yet. Let's create your first one."
          }
          icon={UserX}
          actionText="Add Client"
          onAction={handleAddClient}
        />
      ) : (
        <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[--border-subtle] h-10 text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary] px-6 select-none bg-[--bg-surface]">
                  <th className="pl-6 font-medium">Name</th>
                  <th className="font-medium">Phone</th>
                  <th className="font-medium text-center">Consultations</th>
                  <th className="font-medium text-right">Lifetime Value</th>
                  <th className="font-medium">Assigned Astrologer</th>
                  <th className="font-medium">Last Seen</th>
                  <th className="font-medium">Tags</th>
                  <th className="pr-6 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => {
                  const initials = getInitials(client.name);
                  const tags = parseTags(client.tags);

                  // Calculate Lifetime Value
                  const ltv = client.consultations
                    ? client.consultations
                        .filter((c) => c.paid)
                        .reduce((sum, c) => sum + (c.amount || 0), 0)
                    : 0;

                  // Find Assigned Astrologer (one with most consultations)
                  let assignedAstroName: string | null = null;
                  if (client.consultations && client.consultations.length > 0) {
                    const counts: Record<string, { count: number; name: string }> = {};
                    client.consultations.forEach((c) => {
                      if (c.astrologer) {
                        const id = c.astrologer.id;
                        if (!counts[id]) {
                          counts[id] = { count: 0, name: c.astrologer.name };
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
                          assignedAstroName = val.name;
                        }
                      }
                    }
                  }

                  const firstAstroName = assignedAstroName ? assignedAstroName.split(' ')[0] : '';

                  return (
                    <tr
                      key={client.id}
                      className="border-b border-[--border-subtle] h-12 text-[13px] hover:bg-[--bg-elevated] transition-colors group cursor-pointer"
                      onClick={() => router.push(`/clients/${client.id}`)}
                    >
                      {/* Name Avatar */}
                      <td className="pl-6 font-medium text-[--text-primary]">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[--bg-overlay] border border-[--border-subtle] flex items-center justify-center shrink-0">
                            <span className="text-[12px] font-semibold text-[--accent-primary]">
                              {initials}
                            </span>
                          </div>
                          <span className="group-hover:underline">
                            {client.name}
                          </span>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="text-[--text-secondary] font-mono">
                        {client.phone}
                      </td>

                      {/* Total Consultations */}
                      <td className="text-center font-mono text-[--text-primary]">
                        {client._count?.consultations || 0}
                      </td>

                      {/* Lifetime Value */}
                      <td className="text-right font-mono text-[--text-primary]">
                        {formatCurrency(ltv)}
                      </td>

                      {/* Assigned Astrologer */}
                      <td>
                        {assignedAstroName ? (
                          <div className="flex items-center gap-2">
                            <AstrologerAvatar name={assignedAstroName} size={20} />
                            <span className="text-[--text-primary] font-medium">{firstAstroName}</span>
                          </div>
                        ) : (
                          <span className="text-[--text-muted] font-mono">—</span>
                        )}
                      </td>

                      {/* Last Seen */}
                      <td className="text-[--text-secondary] font-mono">
                        {formatDate(client.createdAt)}
                      </td>

                      {/* Tags */}
                      <td>
                        <div className="flex items-center gap-1">
                          {tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="px-1.5 py-0.5 rounded-[4px] text-[10px] font-medium bg-[--bg-overlay] border border-[--border-subtle] text-[--text-secondary]"
                            >
                              {tag}
                            </span>
                          ))}
                          {tags.length > 2 && (
                            <span className="text-[11px] text-[--text-muted]">
                              +{tags.length - 2} more
                            </span>
                          )}
                          {tags.length === 0 && (
                            <span className="text-[11px] text-[--text-muted]">
                              —
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="pr-6 text-right" onClick={(e) => e.stopPropagation()}>
                        <Link
                          href={`/clients/${client.id}`}
                          className="inline-flex items-center justify-center text-[12px] font-medium text-[--text-secondary] hover:text-[--text-primary] hover:bg-[--bg-overlay] h-7 px-3 rounded-[--radius-sm] border border-[--border-subtle] transition-all"
                        >
                          View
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
