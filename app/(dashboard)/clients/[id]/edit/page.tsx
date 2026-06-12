'use client';

import React, { useState, useEffect } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import ClientForm from '@/components/clients/ClientForm';
import { Client } from '@/types';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function EditClientPage({ params }: { params: { id: string } }) {
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadClient() {
      try {
        const res = await fetch(`/api/clients/${params.id}`);
        if (!res.ok) throw new Error('Client not found');
        const data = await res.json();
        setClient(data);
      } catch (err) {
        console.error('Failed to load client details:', err);
      } finally {
        setLoading(false);
      }
    }
    loadClient();
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-24 text-[14px] text-[--text-secondary] font-mono">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-[--accent-primary]" /> Loading client profile...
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

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-[480px]">
        <PageHeader
          title="Edit Client"
          description={`Modifying profile details for ${client.name}`}
        />
        <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-6">
          <ClientForm initialData={client} isEdit={true} />
        </div>
      </div>
    </div>
  );
}
