'use client';

import React from 'react';
import { getAstrologerColor } from '@/lib/utils';

interface AstrologerAvatarProps {
  name: string;
  size?: 20 | 32 | 48;
  className?: string;
}

export default function AstrologerAvatar({ name, size = 32, className = '' }: AstrologerAvatarProps) {
  const color = getAstrologerColor(name || 'Unknown');
  
  const initials = (name || 'U')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const sizeClasses = {
    20: 'w-5 h-5 text-[9px] font-semibold',
    32: 'w-8 h-8 text-[12px] font-semibold',
    48: 'w-12 h-12 text-[16px] font-bold',
  };

  return (
    <div
      style={{ backgroundColor: color }}
      className={`rounded-full flex items-center justify-center text-white shrink-0 shadow-sm border border-black/10 select-none ${sizeClasses[size]} ${className}`}
      title={name}
    >
      {initials}
    </div>
  );
}
