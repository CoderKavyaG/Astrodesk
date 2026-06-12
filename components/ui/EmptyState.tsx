import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon: LucideIcon;
  actionText?: string;
  onAction?: () => void;
}

export default function EmptyState({
  title,
  description,
  icon: Icon,
  actionText,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-[--border-default] rounded-[--radius-md] p-12 text-center h-[350px] bg-[--bg-surface] relative overflow-hidden group">
      <div className="w-12 h-12 rounded-[--radius-md] bg-[--bg-overlay] border border-[--border-subtle] flex items-center justify-center mb-4 text-[--text-secondary] transition-transform duration-300 group-hover:scale-110">
        <Icon className="w-6 h-6 text-[--accent-primary]" />
      </div>
      <h3 className="text-[15px] font-semibold text-[--text-primary] tracking-tight">
        {title}
      </h3>
      <p className="text-[13px] text-[--text-secondary] max-w-sm mt-1 mb-6 leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="bg-[--accent-primary] hover:bg-[--accent-primary-hover] text-white h-8 px-4 text-[13px] font-medium rounded-[--radius-sm] transition-all focus-visible:ring-2 focus-visible:ring-[--accent-glow] focus-visible:outline-none cursor-pointer"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
