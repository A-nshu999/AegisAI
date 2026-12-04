import React from 'react';
import { cn } from '@/lib/utils';
import { RegionCodeChip } from '@/components/ui/InstrumentPrimitives';

export const AuthorityPageHeader: React.FC<{
  title: string;
  subtitle: string;
  eyebrow?: string;
  regionCode?: string;
  regionName?: string;
  badges?: React.ReactNode;
  actions?: React.ReactNode;
}> = ({ title, subtitle, eyebrow, regionCode, regionName, badges, actions }) => (
  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D5E0E8] pb-4">
    <div className="min-w-0 space-y-1">
      {eyebrow && (
        <div className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.1em] text-[#168A96]">
          {eyebrow}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="font-display text-[21px] font-semibold tracking-[-0.015em] text-[#172B3D] sm:text-[22px]">
          {title}
        </h1>
        {regionCode && <RegionCodeChip code={regionCode} name={regionName} />}
        {badges}
      </div>
      <p className="text-[12.5px] text-[#63778A]">{subtitle}</p>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

export const AuthoritySurface: React.FC<{
  children: React.ReactNode;
  className?: string;
  elevated?: boolean;
}> = ({ children, className, elevated = false }) => (
  <div
    className={cn(
      'rounded-[12px] border border-[#D5E0E8] bg-white',
      elevated
        ? 'shadow-[0_2px_6px_rgba(23,43,61,0.06)]'
        : 'shadow-[0_1px_2px_rgba(23,43,61,0.04)]',
      className
    )}
  >
    {children}
  </div>
);

export const AuthorityGlassPanel: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => (
  <div className={cn('glass-authority rounded-[12px]', className)}>{children}</div>
);
