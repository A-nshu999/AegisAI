import React, { useMemo } from 'react';
import { Search, X } from 'lucide-react';
import {
  DISASTER_CATEGORY_LIST,
  SEVERITY_STYLES,
  type SeverityLevel,
} from '@/config/disasterStyles';
import { ALL_INDIA_REGION } from '@/config/regions';
import { useAegis } from '@/context/AegisContext';
import { HazardGlyph } from '@/components/ui/HazardGlyph';
import { cn } from '@/lib/utils';

export const MonitoringFilterRail: React.FC<{ className?: string }> = ({ className }) => {
  const {
    region,
    events,
    filters,
    toggleCategory,
    selectAllCategories,
    clearAllCategories,
    toggleSeverity,
    setTimeWindow,
    setSearchQuery,
    resetFilters,
  } = useAegis();

  const countsByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const evt of events) {
      if (region.id !== ALL_INDIA_REGION.id && evt.regionId !== region.id) continue;
      map.set(evt.category, (map.get(evt.category) || 0) + 1);
    }
    return map;
  }, [events, region.id]);

  const hasCustomFilter =
    filters.categories.length < DISASTER_CATEGORY_LIST.length ||
    filters.severities.length < 4 ||
    filters.timeWindow !== 'ALL' ||
    filters.searchQuery.trim() !== '';

  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-xl border border-[#293B52] bg-[#17243A]',
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-[rgba(148,163,184,0.16)] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="font-display text-[12px] font-semibold text-[#F8FAFC]">
            Hazard Layers
          </span>
          <span className="rounded-md border border-[#293B52] bg-[#111C2E] px-1.5 py-0.5 font-mono-tabular text-[10px] text-[#38BDF8]">
            {filters.categories.length}
          </span>
        </div>
        {hasCustomFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-mono-tabular text-[10px] font-medium text-[#38BDF8] hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3.5">
        {/* Location / Title Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#7C8BA1]" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search district, event ID..."
            className="h-8 w-full rounded-lg border border-[#293B52] bg-[#111C2E] pl-8 pr-7 text-[12px] text-[#F8FAFC] placeholder-[#7C8BA1] focus:border-[#38BDF8] focus:outline-none"
          />
          {filters.searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear filter search"
              className="absolute right-2 top-2 text-[#7C8BA1] hover:text-[#F8FAFC]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Time Window */}
        <div>
          <div className="mb-1.5 text-[11px] font-medium text-[#A7B4C7]">Observation Window</div>
          <div className="grid grid-cols-5 gap-1">
            {(['ALL', '1H', '6H', '24H', '7D'] as const).map((tw) => (
              <button
                key={tw}
                type="button"
                onClick={() => setTimeWindow(tw)}
                className={cn(
                  'rounded-md border py-1 font-mono-tabular text-[10px] font-medium transition-colors',
                  filters.timeWindow === tw
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'border-[#293B52] bg-[#111C2E] text-[#A7B4C7] hover:text-[#F8FAFC]'
                )}
              >
                {tw}
              </button>
            ))}
          </div>
        </div>

        {/* Severity Filter */}
        <div>
          <div className="mb-1.5 text-[11px] font-medium text-[#A7B4C7]">Severity Band</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(['CRITICAL', 'HIGH', 'MODERATE', 'LOW'] as SeverityLevel[]).map((sev) => {
              const active = filters.severities.includes(sev);
              const spec = SEVERITY_STYLES[sev];
              return (
                <button
                  key={sev}
                  type="button"
                  onClick={() => toggleSeverity(sev)}
                  className={cn(
                    'flex items-center justify-between rounded-md border px-2.5 py-1.5 font-mono-tabular text-[10px] font-medium transition-colors',
                    active
                      ? 'text-[#F8FAFC]'
                      : 'border-[#293B52] bg-[#111C2E] text-[#7C8BA1] opacity-60'
                  )}
                  style={
                    active
                      ? { borderColor: spec.borderColor, backgroundColor: spec.bgTint }
                      : undefined
                  }
                >
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: spec.color }} />
                    {sev}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 12 Disaster Categories */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#A7B4C7]">Hazard Categories (12)</span>
            <div className="flex items-center gap-2 font-mono-tabular text-[10px]">
              <button
                type="button"
                onClick={selectAllCategories}
                className="text-[#38BDF8] hover:underline"
              >
                All
              </button>
              <button
                type="button"
                onClick={clearAllCategories}
                className="text-[#A7B4C7] hover:text-[#F8FAFC] hover:underline"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="space-y-1">
            {DISASTER_CATEGORY_LIST.map((cat) => {
              const checked = filters.categories.includes(cat.id);
              const count = countsByCategory.get(cat.id) ?? 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition-colors',
                    checked
                      ? 'border-[#293B52] bg-[#111C2E] text-[#F8FAFC]'
                      : 'border-transparent bg-transparent text-[#7C8BA1] opacity-60 hover:opacity-90'
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <HazardGlyph category={cat.id} size={14} className="shrink-0" />
                    <span className="truncate">{cat.label}</span>
                  </span>
                  {count > 0 && (
                    <span className="font-mono-tabular text-[10px] font-semibold text-[#38BDF8]">
                      {String(count).padStart(2, '0')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
