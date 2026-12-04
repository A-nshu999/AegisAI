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
  accentColor?: string;
  className?: string;
}> = ({ title, count, rightSlot, accentColor = '#168A96', className }) => (
  <div
    className={cn(
      'flex items-center justify-between gap-2 border-b border-[#E4EBF1] bg-[#FFFFFF] px-4 py-2.5',
      className
    )}
  >
    <div className="flex items-center gap-2 min-w-0">
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: accentColor }}
      />
      <h2 className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.08em] truncate text-[#172B3D]">
        {title}
        {count !== undefined && (
          <span className="ml-2 text-[#8293A3]">
            {String(count).padStart(2, '0')}
          </span>
        )}
      </h2>
    </div>
    {rightSlot && <div className="flex items-center gap-1.5 shrink-0">{rightSlot}</div>}
  </div>
);

const AUTHORITY_SEVERITY_PALETTE: Record<
  SeverityLevel,
  { color: string; bgTint: string; borderColor: string }
> = {
  CRITICAL: {
    color: '#D45C61',
    bgTint: '#FCEBEC',
    borderColor: '#F1C6C8',
  },
  HIGH: {
    color: '#D69A3B',
    bgTint: '#FBF3E5',
    borderColor: '#EED6AA',
  },
  MODERATE: {
    color: '#3678B8',
    bgTint: '#EAF2FA',
    borderColor: '#C1D8EE',
  },
  LOW: {
    color: '#329779',
    bgTint: '#E8F4EF',
    borderColor: '#BCE2D3',
  },
};

export const SeverityTag: React.FC<{
  severity: SeverityLevel | 'INSUFFICIENT_DATA';
  compact?: boolean;
  mapColors?: boolean;
}> = ({ severity, compact = false, mapColors = false }) => {
  if (severity === 'INSUFFICIENT_DATA') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#D5E0E8] bg-[#EAF0F5] px-2 py-0.5 font-mono-tabular text-[10px] font-semibold text-[#63778A]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#8293A3]" />
        UNAVAILABLE
      </span>
    );
  }
  const spec = mapColors ? SEVERITY_STYLES[severity] : AUTHORITY_SEVERITY_PALETTE[severity];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-[6px] border px-2 py-0.5 font-mono-tabular text-[10px] font-semibold tracking-wide"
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
    LIVE: 'border-[#BCE2D3] bg-[#E8F4EF] text-[#329779]',
    HISTORICAL: 'border-[#D5E0E8] bg-[#EAF0F5] text-[#63778A]',
    PREDICTED: 'border-[#D5D2EE] bg-[#F0EFF9] text-[#7771B9]',
    MODEL_ESTIMATE: 'border-[#D5D2EE] bg-[#F0EFF9] text-[#7771B9]',
    DEMO: 'border-[#EED6AA] bg-[#FBF3E5] text-[#D69A3B]',
    SIMULATION: 'border-[#C1D8EE] bg-[#EDF3FA] text-[#3678B8]',
    UNAVAILABLE: 'border-[#D5E0E8] bg-[#EAF0F5] text-[#8293A3]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[6px] border px-2 py-0.5 font-mono-tabular text-[10px] font-semibold tracking-wider uppercase',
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
        'rounded-[6px] border px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold',
        light
          ? 'border-[#CBD5E1] bg-[#F1F5F9] text-[#1769AA]'
          : 'border-[#168A96]/25 bg-[#E8F3F4] text-[#168A96]'
      )}
    >
      {code}
    </span>
    {name && <span className={light ? 'text-[#172033]' : 'text-[#172B3D]'}>{name}</span>}
  </span>
);

export const UnavailableBlock: React.FC<{
  title?: string;
  reason?: string;
  onRetry?: () => void;
}> = ({ title = 'DATA UNAVAILABLE — SOURCE NOT CONNECTED', reason, onRetry }) => (
  <div className="aegis-hatched flex flex-col items-center justify-center gap-2 rounded-[12px] border border-[#D5E0E8] p-5 text-center">
    <div className="font-mono-tabular text-[12px] font-semibold tracking-wide text-[#172B3D]">
      {title}
    </div>
    {reason && <p className="max-w-md text-[12px] text-[#63778A]">{reason}</p>}
    {onRetry && (
      <button onClick={onRetry} className="aegis-btn-secondary mt-1 px-3 py-1.5 text-[11px]">
        Retry Connection
      </button>
    )}
  </div>
);

export const EmptyRegionState: React.FC<{
  regionName: string;
  regionCode?: string;
  entityLabel?: string;
  onReset: () => void;
}> = ({ regionName, regionCode, entityLabel = 'records', onReset }) => (
  <div className="flex flex-col items-center justify-center gap-2 rounded-[12px] border border-[#D5E0E8] bg-white p-6 text-center">
    <div className="font-display text-[14px] font-semibold text-[#172B3D]">
      No active {entityLabel} scoped inside {regionName}
      {regionCode ? ` (${regionCode})` : ''}
    </div>
    <p className="max-w-md text-[12px] text-[#63778A]">
      Expand geographic scope to All India or reset active filters to view upstream signals.
    </p>
    <button onClick={onReset} className="aegis-btn-secondary mt-1 px-3.5 py-1.5 text-[12px]">
      Switch to All India (IND)
    </button>
  </div>
);
