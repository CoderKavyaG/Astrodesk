'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, UserCheck, CalendarDays, BarChart2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import ConstellationBg from './ConstellationBg';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Overview', href: '/', icon: LayoutDashboard },
    { name: 'Clients', href: '/clients', icon: Users },
    { name: 'Astrologers', href: '/astrologers', icon: UserCheck },
    { name: 'Consultations', href: '/consultations', icon: CalendarDays },
    { name: 'Analytics', href: '/analytics', icon: BarChart2 },
  ];

  return (
    <aside className="w-[240px] h-screen bg-[--bg-surface] border-r border-[--border-subtle] flex flex-col justify-between relative overflow-hidden shrink-0">
      {/* Constellation background texture */}
      <ConstellationBg />

      <div>
        {/* Logo Section */}
        <div className="h-14 px-5 flex items-center gap-2.5 select-none z-10 relative">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Hexagon outline */}
            <polygon points="10,1 18.66,5.5 18.66,14.5 10,19 1.34,14.5 1.34,5.5"
              stroke="#8B6FF5" stroke-width="1.2" fill="none" stroke-linejoin="round"/>
            {/* Center circle */}
            <circle cx="10" cy="10" r="2" fill="#8B6FF5"/>
            {/* 6 spokes from center to vertices */}
            <line x1="10" y1="10" x2="10" y2="1" stroke="#8B6FF5" stroke-width="0.8" opacity="0.6"/>
            <line x1="10" y1="10" x2="18.66" y2="5.5" stroke="#8B6FF5" stroke-width="0.8" opacity="0.6"/>
            <line x1="10" y1="10" x2="18.66" y2="14.5" stroke="#8B6FF5" stroke-width="0.8" opacity="0.6"/>
            <line x1="10" y1="10" x2="10" y2="19" stroke="#8B6FF5" stroke-width="0.8" opacity="0.6"/>
            <line x1="10" y1="10" x2="1.34" y2="14.5" stroke="#8B6FF5" stroke-width="0.8" opacity="0.6"/>
            <line x1="10" y1="10" x2="1.34" y2="5.5" stroke="#8B6FF5" stroke-width="0.8" opacity="0.6"/>
          </svg>
          <span className="text-[15px] font-semibold tracking-tight text-[--text-primary]">
            AstroDesk
          </span>
        </div>

        {/* Section eyebrow */}
        <div className="text-[10px] font-medium uppercase tracking-[0.15em] text-[--text-muted] px-6 mt-5 mb-1 select-none">
          Workspace
        </div>

        {/* Nav Items */}
        <nav className="mt-2 px-3 space-y-0.5 z-10 relative">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'h-8 rounded-[--radius-sm] px-3 flex items-center gap-2.5 transition-colors text-[13px] font-medium select-none',
                  isActive
                    ? 'bg-[--bg-elevated] text-[--text-primary]'
                    : 'text-[--text-secondary] hover:bg-[--bg-elevated] hover:text-[--text-primary]'
                )}
              >
                <Icon className="w-[15px] h-[15px] shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="z-10 relative">
        <div className="border-t border-[--border-subtle] px-5 py-4 flex items-center">
          <span className="text-[11px] font-mono text-[--text-muted]">
            AstroDesk v2.0
          </span>
        </div>
      </div>
    </aside>
  );
}
