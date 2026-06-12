'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, Plus, Sparkles, Loader2 } from 'lucide-react';
import { ZODIAC_SIGNS } from '@/lib/constants';
import { Client } from '@/types';

interface ClientFormProps {
  initialData?: Client;
  isEdit?: boolean;
}

export default function ClientForm({ initialData, isEdit = false }: ClientFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [name, setName] = useState(initialData?.name || '');
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [dob, setDob] = useState(() => {
    if (!initialData?.dateOfBirth) return '';
    const d = new Date(initialData.dateOfBirth);
    return d.toISOString().split('T')[0];
  });
  const [birthPlace, setBirthPlace] = useState(initialData?.birthPlace || '');
  const [zodiacSign, setZodiacSign] = useState(initialData?.zodiacSign || '');
  const [occupation, setOccupation] = useState(initialData?.occupation || '');
  const [notes, setNotes] = useState(initialData?.notes || '');

  // Tags chip input states
  const [tags, setTags] = useState<string[]>(() => {
    if (!initialData?.tags) return [];
    try {
      return JSON.parse(initialData.tags);
    } catch {
      return [];
    }
  });
  const [tagInput, setTagInput] = useState('');

  // Validation errors
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = tagInput.trim().toLowerCase();
      if (val && !tags.includes(val)) {
        setTags([...tags, val]);
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (indexToRemove: number) => {
    setTags(tags.filter((_, i) => i !== indexToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { name?: string; phone?: string } = {};

    if (!name.trim()) {
      newErrors.name = 'Full Name is required';
    }
    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    const payload = {
      name,
      phone,
      email: email || null,
      dateOfBirth: dob ? new Date(dob).toISOString() : null,
      birthPlace: birthPlace || null,
      zodiacSign: zodiacSign || null,
      occupation: occupation || null,
      notes: notes || null,
      tags: JSON.stringify(tags),
    };

    try {
      const url = isEdit && initialData ? `/api/clients/${initialData.id}` : '/api/clients';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to save client details');
      }

      const savedClient = await res.json();
      router.push(`/clients/${savedClient.id}`);
      router.refresh();
    } catch (error: any) {
      alert(error.message || 'Something went wrong while saving client');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Name */}
      <div>
        <label className="text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary] block mb-1.5">
          Full Name <span className="text-[--error]">*</span>
        </label>
        <input
          type="text"
          value={name}
          disabled={isSubmitting}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors({ ...errors, name: undefined });
          }}
          placeholder="E.g. Aarav Sharma"
          className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 text-[--text-primary] placeholder-[--text-muted] focus:outline-none focus:border-[--accent-primary] focus:ring-2 focus:ring-[--accent-glow] transition-all disabled:opacity-50"
        />
        {errors.name && (
          <span className="text-[12px] text-[--error] mt-1 block">
            {errors.name}
          </span>
        )}
      </div>

      {/* Phone */}
      <div>
        <label className="text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary] block mb-1.5">
          Phone <span className="text-[--error]">*</span>
        </label>
        <input
          type="text"
          value={phone}
          disabled={isSubmitting}
          onChange={(e) => {
            setPhone(e.target.value);
            if (errors.phone) setErrors({ ...errors, phone: undefined });
          }}
          placeholder="E.g. +91 98765 43210"
          className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 text-[--text-primary] placeholder-[--text-muted] focus:outline-none focus:border-[--accent-primary] focus:ring-2 focus:ring-[--accent-glow] transition-all disabled:opacity-50"
        />
        {errors.phone && (
          <span className="text-[12px] text-[--error] mt-1 block">
            {errors.phone}
          </span>
        )}
      </div>

      {/* Email */}
      <div>
        <label className="text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary] block mb-1.5">
          Email Address
        </label>
        <input
          type="email"
          value={email}
          disabled={isSubmitting}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E.g. aarav.sharma@example.com"
          className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 text-[--text-primary] placeholder-[--text-muted] focus:outline-none focus:border-[--accent-primary] focus:ring-2 focus:ring-[--accent-glow] transition-all disabled:opacity-50"
        />
      </div>

      {/* Grid: DOB & Birth Place */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary] block mb-1.5">
            Date of Birth
          </label>
          <input
            type="date"
            value={dob}
            disabled={isSubmitting}
            onChange={(e) => setDob(e.target.value)}
            className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 text-[--text-primary] focus:outline-none focus:border-[--accent-primary] focus:ring-2 focus:ring-[--accent-glow] transition-all disabled:opacity-50"
          />
        </div>
        <div>
          <label className="text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary] block mb-1.5">
            Birth Place
          </label>
          <input
            type="text"
            value={birthPlace}
            disabled={isSubmitting}
            onChange={(e) => setBirthPlace(e.target.value)}
            placeholder="E.g. Delhi, India"
            className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 text-[--text-primary] placeholder-[--text-muted] focus:outline-none focus:border-[--accent-primary] focus:ring-2 focus:ring-[--accent-glow] transition-all disabled:opacity-50"
          />
        </div>
      </div>

      {/* Grid: Zodiac Sign & Occupation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary] block mb-1.5 flex items-center gap-1">
            Zodiac Sign <Sparkles className="w-3 h-3 text-[--accent-amber]" />
          </label>
          <select
            value={zodiacSign}
            disabled={isSubmitting}
            onChange={(e) => setZodiacSign(e.target.value)}
            className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 text-[--text-primary] focus:outline-none focus:border-[--accent-primary] focus:ring-2 focus:ring-[--accent-glow] transition-all disabled:opacity-50"
          >
            <option value="">Select Zodiac Sign</option>
            {ZODIAC_SIGNS.map((sign) => (
              <option key={sign.name} value={sign.name}>
                {sign.symbol} {sign.name} ({sign.element})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary] block mb-1.5">
            Occupation
          </label>
          <input
            type="text"
            value={occupation}
            disabled={isSubmitting}
            onChange={(e) => setOccupation(e.target.value)}
            placeholder="E.g. Software Engineer"
            className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] h-9 px-3 text-[--text-primary] placeholder-[--text-muted] focus:outline-none focus:border-[--accent-primary] focus:ring-2 focus:ring-[--accent-glow] transition-all disabled:opacity-50"
          />
        </div>
      </div>

      {/* Tags chip input */}
      <div>
        <label className="text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary] block mb-1.5">
          Client Tags
        </label>
        <div className="min-h-[38px] bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] px-3 py-1.5 flex flex-wrap gap-1.5 items-center">
          {tags.map((tag, idx) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] text-[11px] font-medium bg-[--bg-surface] border border-[--border-subtle] text-[--text-primary]"
            >
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => handleRemoveTag(idx)}
                className="text-[--text-muted] hover:text-[--text-primary] focus:outline-none cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          <input
            type="text"
            value={tagInput}
            disabled={isSubmitting}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleAddTag}
            placeholder={tags.length === 0 ? "Type a tag and press Enter..." : "Add tag..."}
            className="flex-1 bg-transparent border-0 outline-none p-0 text-[14px] text-[--text-primary] placeholder-[--text-muted] min-w-[120px] focus:ring-0 focus:border-0"
          />
        </div>
      </div>

      {/* General Notes */}
      <div>
        <label className="text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary] block mb-1.5">
          General Notes
        </label>
        <textarea
          value={notes}
          disabled={isSubmitting}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Enter consultation summaries or special requests..."
          rows={4}
          className="w-full bg-[--bg-overlay] border border-[--border-default] rounded-[--radius-sm] text-[14px] p-3 text-[--text-primary] placeholder-[--text-muted] focus:outline-none focus:border-[--accent-primary] focus:ring-2 focus:ring-[--accent-glow] transition-all resize-none disabled:opacity-50"
        />
      </div>

      {/* Action Row */}
      <div className="pt-4 border-t border-[--border-subtle] flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          disabled={isSubmitting}
          className="text-[--text-secondary] hover:text-[--text-primary] hover:bg-[--bg-elevated] text-[13px] font-medium h-9 px-4 rounded-[--radius-sm] transition-all cursor-pointer disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-[--accent-primary] hover:bg-[--accent-primary-hover] text-white h-9 px-5 text-[13px] font-medium rounded-[--radius-sm] transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-[--accent-glow] focus-visible:outline-none cursor-pointer disabled:opacity-50"
        >
          {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {isEdit ? 'Save Changes' : 'Save Client'}
        </button>
      </div>
    </form>
  );
}
