import React from 'react';
import { getAstrologerColor } from '@/lib/utils';

interface AstrologerAvatarProps {
  name: string;
  size?: 20 | 24 | 32 | 48;
}

export default function AstrologerAvatar({ name, size = 32 }: AstrologerAvatarProps) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const color = getAstrologerColor(name);

  const sizeClasses = {
    20: 'w-5 h-5 text-[9px]',
    24: 'w-6 h-6 text-[10px]',
    32: 'w-8 h-8 text-[12px]',
    48: 'w-12 h-12 text-[16px]',
  };

  return (
    <div
      className={`${sizeClasses[size]} rounded-full flex items-center justify-center border border-[--border-subtle] shrink-0 font-semibold text-white select-none`}
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  );
}
