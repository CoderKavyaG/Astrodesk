'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Plus, UserX } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import { Client } from '@/types';
import { ZODIAC_SIGNS } from '@/lib/constants';
import { formatDate } from '@/lib/utils';

export default function ClientList() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  // Mock clients data for initial visual layout commit
  const mockClients: Client[] = [
    {
      id: '1',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@example.com',
      phone: '+91 98765 43210',
      dateOfBirth: '1990-04-15T08:30:00Z',
      birthPlace: 'Delhi',
      zodiacSign: 'Aries',
      occupation: 'Software Engineer',
      notes: null,
      tags: JSON.stringify(['vip', 'repeat']),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      _count: { consultations: 5 },
    },
    {
      id: '2',
      name: 'Ishaan Patel',
      email: 'ishaan.patel@example.com',
      phone: '+91 87654 32109',
      dateOfBirth: '1985-05-10T14:45:00Z',
      birthPlace: 'Ahmedabad',
      zodiacSign: 'Taurus',
      occupation: 'Business Owner',
      notes: null,
      tags: JSON.stringify(['vip']),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      _count: { consultations: 3 },
    },
    {
      id: '3',
      name: 'Ananya Iyer',
      email: 'ananya.iyer@example.com',
      phone: '+91 76543 21098',
      dateOfBirth: '1995-06-21T11:15:00Z',
      birthPlace: 'Chennai',
      zodiacSign: 'Gemini',
      occupation: 'Marketing Manager',
      notes: null,
      tags: JSON.stringify(['repeat']),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      _count: { consultations: 4 },
    },
    {
      id: '4',
      name: 'Riya Sen',
      email: 'riya.sen@example.com',
      phone: '+91 65432 10987',
      dateOfBirth: '1992-07-12T23:30:00Z',
      birthPlace: 'Kolkata',
      zodiacSign: 'Cancer',
      occupation: 'Designer',
      notes: null,
      tags: JSON.stringify([]),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      _count: { consultations: 1 },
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

  const getZodiacSymbol = (signName: string | null) => {
    if (!signName) return '';
    const match = ZODIAC_SIGNS.find((z) => z.name.toLowerCase() === signName.toLowerCase());
    return match ? `${match.symbol} ${match.name}` : signName;
  };

  // Filter logic
  const filteredClients = mockClients.filter((client) => {
    const query = searchQuery.toLowerCase();
    const nameMatch = client.name.toLowerCase().includes(query);
    const phoneMatch = client.phone.toLowerCase().includes(query);
    const zodiacMatch = client.zodiacSign?.toLowerCase().includes(query) || false;
    return nameMatch || phoneMatch || zodiacMatch;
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
        description={`${mockClients.length} clients registered in your workspace`}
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
          placeholder="Search by name, phone, or zodiac sign..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 pl-9 pr-4 text-[--text-primary] placeholder-[--text-muted] focus:outline-none focus:border-[--accent-primary] focus:ring-2 focus:ring-[--accent-glow] transition-all"
        />
      </div>

      {/* Clients Table */}
      {filteredClients.length === 0 ? (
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
                  <th className="font-medium">Zodiac Sign</th>
                  <th className="font-medium">Phone</th>
                  <th className="font-medium text-center">Consultations</th>
                  <th className="font-medium">Last Seen</th>
                  <th className="font-medium">Tags</th>
                  <th className="pr-6 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => {
                  const initials = getInitials(client.name);
                  const tags = parseTags(client.tags);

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

                      {/* Zodiac Sign */}
                      <td className="text-[--text-secondary]">
                        {getZodiacSymbol(client.zodiacSign)}
                      </td>

                      {/* Phone */}
                      <td className="text-[--text-secondary] font-mono">
                        {client.phone}
                      </td>

                      {/* Total Consultations */}
                      <td className="text-center font-mono text-[--text-primary]">
                        {client._count?.consultations || 0}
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
