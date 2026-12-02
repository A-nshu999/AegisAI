import React from 'react';
import { cn } from '@/lib/utils';
import { RegionCodeChip } from '@/components/ui/InstrumentPrimitives';

export const AuthorityPageHeader: React.FC<{
  title: string;
  subtitle: string;
  regionCode?: string;
  regionName?: string;
  badges?: React.ReactNode;
  actions?: React.ReactNode;
}> = ({ title, subtitle, regionCode, regionName, badges, actions }) => (
  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#293B52] pb-4">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="font-display text-[22px] font-bold tracking-tight text-[#F8FAFC]">
          {title}
        </h1>
        {regionCode && <RegionCodeChip code={regionCode} name={regionName} />}
        {badges}
      </div>
      <p className="mt-1 text-[13px] text-[#A7B4C7]">{subtitle}</p>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
  </div>
);

export const AuthoritySurface: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => (
  <div
    className={cn(
      'rounded-xl border border-[#293B52] bg-[#17243A] shadow-[0_8px_24px_rgba(0,0,0,0.16)]',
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
  <div className={cn('glass-authority rounded-xl', className)}>{children}</div>
);
