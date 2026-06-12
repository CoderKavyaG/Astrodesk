import React from 'react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number;
  delta?: {
    value: string | number;
    isPositive?: boolean;
    text?: string;
  };
  highlightAmber?: boolean;
}

export default function StatCard({ label, value, delta, highlightAmber = false }: StatCardProps) {
  return (
    <div
      className={cn(
        'bg-[--bg-surface] border border-[--border-subtle] rounded-[--radius-md] p-5 flex flex-col justify-between h-[120px] transition-all duration-300 hover:border-[--border-default] relative overflow-hidden group',
        highlightAmber && 'border-l-2 border-l-[--accent-amber]'
      )}
    >
      {/* Background glow animation effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[rgba(139,111,245,0.02)] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />

      {/* Top row: Label */}
      <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[--text-secondary]">
        {label}
      </div>

      {/* Center row: Large Value */}
      <div className="text-[26px] font-mono font-medium text-[--text-primary] tracking-tight leading-none my-1">
        {value}
      </div>

      {/* Bottom row: Delta badge */}
      <div className="flex items-center gap-1.5 min-h-[18px]">
        {delta && (
          <span
            className={cn(
              'px-1.5 py-0.5 rounded-[4px] text-[10px] font-medium leading-none font-mono',
              delta.isPositive
                ? 'bg-[rgba(76,175,125,0.12)] text-[#4CAF7D]'
                : 'bg-[rgba(224,85,85,0.12)] text-[#E05555]'
            )}
          >
            {delta.isPositive ? '+' : ''}
            {delta.value}
          </span>
        )}
        {delta?.text && (
          <span className="text-[11px] text-[--text-muted]">
            {delta.text}
          </span>
        )}
      </div>
    </div>
  );
}
