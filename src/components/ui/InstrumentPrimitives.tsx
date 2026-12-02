import React from 'react';
import { SEVERITY_STYLES, type DataClassification, type SeverityLevel } from '@/config/disasterStyles';
import { cn } from '@/lib/utils';

export const InstrumentPanel: React.FC<{
  children: React.ReactNode;
  className?: string;
  brackets?: boolean;
}> = ({ children, className }) => (
  <div className={cn('aegis-panel', className)}>{children}</div>
);

export const PanelHeader: React.FC<{
  title: string;
  count?: number | string;
  rightSlot?: React.ReactNode;
  className?: string;
}> = ({ title, count, rightSlot, className }) => (
  <div
    className={cn(
      'flex items-center justify-between gap-2 border-b border-[#293B52] px-4 py-2.5',
      className
    )}
  >
    <div className="flex items-center gap-2 min-w-0">
      <span className="h-2 w-2 shrink-0 rounded-full bg-[#38BDF8]" />
      <h2 className="font-display text-[12px] font-semibold uppercase tracking-[0.06em] truncate text-[#F8FAFC]">
        {title}
        {count !== undefined && (
          <span className="ml-1.5 font-mono-tabular text-[#38BDF8]">({String(count).padStart(2, '0')})</span>
        )}
      </h2>
    </div>
    {rightSlot && <div className="flex items-center gap-1.5 shrink-0">{rightSlot}</div>}
  </div>
);

export const SeverityTag: React.FC<{
  severity: SeverityLevel | 'INSUFFICIENT_DATA';
  compact?: boolean;
}> = ({ severity, compact = false }) => {
  if (severity === 'INSUFFICIENT_DATA') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#293B52] bg-[#111C2E] px-2 py-0.5 font-mono-tabular text-[10px] font-medium text-[#A7B4C7]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#A7B4C7]" />
        UNAVAILABLE
      </span>
    );
  }
  const spec = SEVERITY_STYLES[severity];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono-tabular text-[10px] font-semibold tracking-wide"
      style={{
        color: spec.color,
        backgroundColor: spec.bgTint,
        borderColor: spec.borderColor,
      }}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: spec.color }} />
      {severity === 'CRITICAL' && !compact && <span aria-hidden>!</span>}
      {compact ? severity.slice(0, 4) : severity}
    </span>
  );
};

export const DataClassBadge: React.FC<{
  dataClass: DataClassification | 'MODEL_ESTIMATE' | 'UNAVAILABLE';
}> = ({ dataClass }) => {
  const normalizedLabel = dataClass === 'PREDICTED' ? 'MODEL ESTIMATE' : dataClass.replace('_', ' ');
  const styles: Record<string, string> = {
    LIVE: 'border-[#2DD4BF]/50 bg-[#2DD4BF]/12 text-[#2DD4BF]',
    HISTORICAL: 'border-[#94A3B8]/40 bg-[#94A3B8]/10 text-[#CBD5E1]',
    PREDICTED: 'border-[#38BDF8]/50 bg-[#38BDF8]/12 text-[#38BDF8]',
    MODEL_ESTIMATE: 'border-[#38BDF8]/50 bg-[#38BDF8]/12 text-[#38BDF8]',
    DEMO: 'border-[#F59E0B]/45 bg-[#F59E0B]/12 text-[#FBBF24]',
    SIMULATION: 'border-[#FB923C]/50 bg-[#FB923C]/12 text-[#FB923C]',
    UNAVAILABLE: 'border-[#64748B]/45 bg-[#64748B]/10 text-[#94A3B8]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 font-mono-tabular text-[10px] font-semibold tracking-wider uppercase',
        styles[dataClass] || styles.DEMO
      )}
    >
      {normalizedLabel}
    </span>
  );
};

export const RegionCodeChip: React.FC<{ code: string; name?: string; light?: boolean }> = ({
  code,
  name,
  light = false,
}) => (
  <span className="inline-flex items-center gap-1.5">
    <span
      className={cn(
        'rounded-md border px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold',
        light
          ? 'border-[#CBD5E1] bg-[#F1F5F9] text-[#1769AA]'
          : 'border-[#38BDF8]/35 bg-[#38BDF8]/10 text-[#38BDF8]'
      )}
    >
      {code}
    </span>
    {name && <span className={light ? 'text-[#172033]' : 'text-[#F8FAFC]'}>{name}</span>}
  </span>
);

export const UnavailableBlock: React.FC<{
  title?: string;
  reason?: string;
  onRetry?: () => void;
}> = ({ title = 'DATA UNAVAILABLE — SOURCE NOT CONNECTED', reason, onRetry }) => (
  <div className="aegis-hatched flex flex-col items-center justify-center gap-2 rounded-xl border border-[#293B52] p-5 text-center">
    <div className="font-mono-tabular text-[12px] font-semibold tracking-wide text-[#F8FAFC]">
      {title}
    </div>
    {reason && <p className="max-w-md text-[12px] text-[#A7B4C7]">{reason}</p>}
    {onRetry && (
      <button onClick={onRetry} className="aegis-btn-secondary mt-1 px-3 py-1.5 text-[11px]">
        Retry Connection
      </button>
    )}
  </div>
);

export const EmptyRegionState: React.FC<{
  regionName: string;
  regionCode: string;
  onReset?: () => void;
}> = ({ regionName, regionCode, onReset }) => (
  <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-[#293B52] bg-[#111C2E] p-6 text-center">
    <svg width="48" height="52" viewBox="0 0 100 110" className="opacity-30" aria-hidden>
      <path
        d="M42 8 L54 12 L59 22 L72 28 L86 24 L92 34 L78 44 L68 50 L62 66 L50 88 L45 102 L38 88 L32 68 L20 56 L14 42 L26 30 L34 18 Z"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="2"
      />
    </svg>
    <div className="font-mono-tabular text-[12px] font-semibold tracking-wide text-[#F8FAFC]">
      NO ACTIVE EVENTS IN {regionName.toUpperCase()} ({regionCode}) FOR CURRENT FILTERS
    </div>
    {onReset && (
      <button onClick={onReset} className="aegis-btn-secondary px-3.5 py-1.5 text-[12px]">
        Reset Filters
      </button>
    )}
  </div>
);
