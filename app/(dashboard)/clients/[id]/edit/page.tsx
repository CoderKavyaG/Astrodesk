'use client';

import React from 'react';
import PageHeader from '@/components/ui/PageHeader';
import ClientForm from '@/components/clients/ClientForm';
import { Client } from '@/types';

export default function EditClientPage({ params }: { params: { id: string } }) {
  // Mock data representing the client to edit before API integration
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

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-[480px]">
        <PageHeader
          title="Edit Client"
          description={`Modifying profile details for ${mockClient.name}`}
        />
        <div className="bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-6">
          <ClientForm initialData={mockClient} isEdit={true} />
        </div>
      </div>
    </div>
  );
}
