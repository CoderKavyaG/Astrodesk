'use client';

import React from 'react';
import PageHeader from '@/components/ui/PageHeader';
import ClientForm from '@/components/clients/ClientForm';

export default function NewClientPage() {
  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-[480px]">
        <PageHeader
          title="New Client"
          description="Create a client record to start tracking consultations."
        />
        <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-6">
          <ClientForm />
        </div>
      </div>
    </div>
  );
}
