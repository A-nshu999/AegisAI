import React, { useMemo } from 'react';
import { Search, X } from 'lucide-react';
import {
  DISASTER_CATEGORY_LIST,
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
        'flex flex-col overflow-hidden rounded-[12px] border border-[#D5E0E8] bg-white shadow-[0_1px_2px_rgba(23,43,61,0.04)]',
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-[#E4EBF1] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#172B3D]">
            Hazard Layers
          </span>
          <span className="rounded-[6px] border border-[#168A96]/25 bg-[#E8F3F4] px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold text-[#168A96]">
            {filters.categories.length}
          </span>
        </div>
        {hasCustomFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-mono-tabular text-[10px] font-semibold text-[#168A96] hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3.5">
        {/* Location / Title Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#8293A3]" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search district, event ID..."
            className="h-8 w-full rounded-[8px] border border-[#D5E0E8] bg-[#F1F5F8] pl-8 pr-7 text-[12px] text-[#172B3D] placeholder-[#8293A3] focus:border-[#168A96] focus:bg-white focus:outline-none"
          />
          {filters.searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear filter search"
              className="absolute right-2 top-2 text-[#8293A3] hover:text-[#172B3D]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Time Window */}
        <div>
          <div className="mb-1.5 text-[11px] font-semibold text-[#63778A]">Observation Window</div>
          <div className="grid grid-cols-5 gap-1">
            {(['ALL', '1H', '6H', '24H', '7D'] as const).map((tw) => (
              <button
                key={tw}
                type="button"
                onClick={() => setTimeWindow(tw)}
                className={cn(
                  'rounded-[6px] border py-1 font-mono-tabular text-[10px] font-semibold transition-colors',
                  filters.timeWindow === tw
                    ? 'border-[#168A96] bg-[#168A96] text-white'
                    : 'border-[#D5E0E8] bg-[#EAF0F5] text-[#63778A] hover:text-[#172B3D]'
                )}
              >
                {tw}
              </button>
            ))}
          </div>
        </div>

        {/* Severity Filter */}
        <div>
          <div className="mb-1.5 text-[11px] font-semibold text-[#63778A]">Severity Band</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(['CRITICAL', 'HIGH', 'MODERATE', 'LOW'] as SeverityLevel[]).map((sev) => {
              const active = filters.severities.includes(sev);
              const semantic: Record<SeverityLevel, { color: string; bg: string; border: string }> = {
                CRITICAL: { color: '#D45C61', bg: '#FCEBEC', border: '#F1C6C8' },
                HIGH: { color: '#D69A3B', bg: '#FBF3E5', border: '#EED6AA' },
                MODERATE: { color: '#3678B8', bg: '#EAF2FA', border: '#C1D8EE' },
                LOW: { color: '#329779', bg: '#E8F4EF', border: '#BCE2D3' },
              };
              const spec = semantic[sev];
              return (
                <button
                  key={sev}
                  type="button"
                  onClick={() => toggleSeverity(sev)}
                  className={cn(
                    'flex items-center justify-between rounded-[6px] border px-2.5 py-1.5 font-mono-tabular text-[10px] font-semibold transition-colors',
                    !active && 'border-[#D5E0E8] bg-[#EAF0F5] text-[#8293A3] opacity-70'
                  )}
                  style={
                    active
                      ? { borderColor: spec.border, backgroundColor: spec.bg, color: spec.color }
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
            <span className="text-[11px] font-semibold text-[#63778A]">Hazard Categories (12)</span>
            <div className="flex items-center gap-2 font-mono-tabular text-[10px]">
              <button
                type="button"
                onClick={selectAllCategories}
                className="font-semibold text-[#3678B8] hover:underline"
              >
                All
              </button>
              <button
                type="button"
                onClick={clearAllCategories}
                className="text-[#8293A3] hover:text-[#172B3D] hover:underline"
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
                    'flex w-full items-center justify-between rounded-[8px] border px-2.5 py-1.5 text-left text-[11px] transition-colors',
                    checked
                      ? 'border-[#D5E0E8] bg-[#F1F5F8] font-medium text-[#172B3D]'
                      : 'border-transparent bg-transparent text-[#8293A3] opacity-65 hover:bg-[#EAF0F5]/60 hover:opacity-100'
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
                    <span className="font-mono-tabular text-[10px] font-semibold text-[#3678B8]">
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
