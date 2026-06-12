import React from 'react';
import { cn } from '@/lib/utils';
import { STATUS_COLORS } from '@/lib/constants';

interface BadgeProps {
  children: string;
  variant?: 'scheduled' | 'completed' | 'cancelled' | 'default';
  className?: string;
}

export default function Badge({ children, variant = 'default', className }: BadgeProps) {
  let colors = { bg: 'bg-[--bg-overlay]', text: 'text-[--text-secondary]' };

  if (variant !== 'default' && STATUS_COLORS[variant]) {
    colors = STATUS_COLORS[variant];
  }

  return (
    <span
      className={cn(
        'px-2 py-0.5 rounded-[4px] text-[11px] font-medium leading-none inline-flex items-center justify-center border border-transparent',
        colors.bg,
        colors.text,
        className
      )}
    >
      {children}
    </span>
  );
}
