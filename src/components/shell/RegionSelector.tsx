import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Globe, MapPin, Search, X } from 'lucide-react';
import {
  ALL_INDIA_REGION,
  getStates,
  getUnionTerritories,
} from '@/config/regions';
import { useAegis } from '@/context/AegisContext';
import { cn } from '@/lib/utils';

export const RegionSelector: React.FC = () => {
  const { region, district, setRegionId, setDistrictId, resetToAllIndia } = useAegis();
  const [open, setOpen] = useState(false);
  const [districtOpen, setDistrictOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [districtQuery, setDistrictQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const districtInputRef = useRef<HTMLInputElement>(null);

  const states = useMemo(() => getStates(), []);
  const uts = useMemo(() => getUnionTerritories(), []);

  const q = query.trim().toLowerCase();
  const filteredStates = useMemo(
    () =>
      states.filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.districts.some((d) => d.name.toLowerCase().includes(q))
      ),
    [states, q]
  );

  const filteredUts = useMemo(
    () =>
      uts.filter(
        (u) =>
          !q ||
          u.name.toLowerCase().includes(q) ||
          u.code.toLowerCase().includes(q) ||
          u.districts.some((d) => d.name.toLowerCase().includes(q))
      ),
    [uts, q]
  );

  const dq = districtQuery.trim().toLowerCase();
  const filteredDistricts = useMemo(
    () =>
      region.districts.filter(
        (d) => !dq || d.name.toLowerCase().includes(dq) || d.id.toLowerCase().includes(dq)
      ),
    [region.districts, dq]
  );

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setDistrictOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (open) {
      setDistrictOpen(false);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (districtOpen) {
      setOpen(false);
      setTimeout(() => districtInputRef.current?.focus(), 20);
    }
  }, [districtOpen]);

  return (
    <div ref={containerRef} className="relative flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Select India State or Union Territory scope"
        className={cn(
          'flex h-8 shrink-0 items-center gap-2 rounded-[8px] border border-[#D5E0E8] bg-[#F1F5F8] px-2.5 text-[12px] text-[#172B3D] transition-colors hover:border-[#168A96] hover:bg-white whitespace-nowrap',
          open && 'border-[#168A96] bg-white'
        )}
      >
        <Globe className="h-3.5 w-3.5 shrink-0 text-[#168A96]" />
        <span className="rounded-[6px] border border-[#168A96]/25 bg-[#E8F3F4] px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold text-[#168A96]">
          {region.code}
        </span>
        <span className="max-w-[140px] truncate font-medium">{region.name}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#8293A3]" />
      </button>

      {region.id !== ALL_INDIA_REGION.id && (
        <>
          {region.districts.length > 0 && (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setDistrictOpen((v) => !v)}
                aria-expanded={districtOpen}
                aria-label="Select District"
                className={cn(
                  'flex h-8 shrink-0 items-center gap-1.5 rounded-[8px] border border-[#D5E0E8] bg-[#F1F5F8] px-2.5 text-[11px] text-[#172B3D] transition-colors hover:border-[#168A96] hover:bg-white whitespace-nowrap',
                  districtOpen && 'border-[#168A96] bg-white'
                )}
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#3678B8]" />
                <span className="max-w-[155px] truncate font-medium">
                  {district ? district.name : `All Districts (${region.districts.length})`}
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#8293A3]" />
              </button>

              {districtOpen && (
                <div
                  role="listbox"
                  aria-label="Districts List"
                  className="absolute left-0 top-10 z-[1600] w-[300px] rounded-[12px] border border-[#D5E0E8] bg-white shadow-[0_18px_42px_rgba(23,43,61,0.14)]"
                >
                  <div className="flex items-center gap-2 border-b border-[#E4EBF1] px-3 py-2.5">
                    <Search className="h-3.5 w-3.5 text-[#8293A3]" />
                    <input
                      ref={districtInputRef}
                      type="text"
                      value={districtQuery}
                      onChange={(e) => setDistrictQuery(e.target.value)}
                      placeholder={`Filter ${region.districts.length} districts in ${region.code}...`}
                      className="w-full bg-transparent text-[12px] text-[#172B3D] placeholder-[#8293A3] focus:outline-none"
                    />
                  </div>

                  <div className="max-h-[340px] overflow-y-auto p-2 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDistrictId(null);
                        setDistrictOpen(false);
                        setDistrictQuery('');
                      }}
                      className={cn(
                        'flex w-full items-center justify-between rounded-[8px] px-2.5 py-2 text-left text-[12px] text-[#172B3D] hover:bg-[#EAF0F5]',
                        !district && 'bg-[#E8F3F4] text-[#168A96] font-medium'
                      )}
                    >
                      <span className="font-medium">All Districts ({region.name})</span>
                      <span className="rounded-[6px] border border-[#168A96]/25 bg-white px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold text-[#168A96]">
                        {region.districts.length}
                      </span>
                    </button>

                    {filteredDistricts.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setDistrictId(d.id);
                          setDistrictOpen(false);
                          setDistrictQuery('');
                        }}
                        className={cn(
                          'flex w-full items-center justify-between rounded-[8px] px-2.5 py-1.5 text-left text-[12px] text-[#63778A] hover:bg-[#EAF0F5] hover:text-[#172B3D]',
                          district?.id === d.id && 'bg-[#E8F3F4] text-[#168A96] font-medium'
                        )}
                      >
                        <span className="truncate">{d.name}</span>
                        <span className="font-mono-tabular text-[10px] text-[#8293A3]">
                          {d.lat.toFixed(2)}, {d.lon.toFixed(2)}
                        </span>
                      </button>
                    ))}

                    {filteredDistricts.length === 0 && (
                      <div className="px-2.5 py-3 text-center text-[11px] text-[#8293A3]">
                        No matching district in {region.name}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={resetToAllIndia}
            title="Clear state selection and return to All India"
            className="flex h-8 shrink-0 items-center gap-1 rounded-[8px] border border-[#D5E0E8] bg-white px-2 font-mono-tabular text-[10px] font-medium text-[#63778A] hover:border-[#168A96] hover:text-[#172B3D]"
          >
            <X className="h-3 w-3" />
            <span className="hidden xl:inline">IND</span>
          </button>
        </>
      )}

      {open && (
        <div
          role="listbox"
          aria-label="States and Union Territories List"
          className="absolute left-0 top-10 z-[1600] w-[320px] rounded-[12px] border border-[#D5E0E8] bg-white shadow-[0_18px_42px_rgba(23,43,61,0.14)]"
        >
          <div className="flex items-center gap-2 border-b border-[#E4EBF1] px-3 py-2.5">
            <Search className="h-3.5 w-3.5 text-[#8293A3]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter 28 States / 8 UTs or district..."
              className="w-full bg-transparent text-[12px] text-[#172B3D] placeholder-[#8293A3] focus:outline-none"
            />
          </div>

          <div className="max-h-[340px] overflow-y-auto p-2">
            <button
              type="button"
              onClick={() => {
                setRegionId(ALL_INDIA_REGION.id, null);
                setOpen(false);
                setQuery('');
                setDistrictQuery('');
              }}
              className={cn(
                'flex w-full items-center justify-between rounded-[8px] px-2.5 py-2 text-left text-[12px] text-[#172B3D] hover:bg-[#EAF0F5]',
                region.id === ALL_INDIA_REGION.id && 'bg-[#E8F3F4] text-[#168A96]'
              )}
            >
              <span className="font-medium">All India (National Scope)</span>
              <span className="rounded-[6px] border border-[#168A96]/25 bg-white px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold text-[#168A96]">
                IND
              </span>
            </button>

            {filteredStates.length > 0 && (
              <div className="mt-2">
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#8293A3]">
                  States ({filteredStates.length})
                </div>
                {filteredStates.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setRegionId(st.id, null);
                      setOpen(false);
                      setQuery('');
                      setDistrictQuery('');
                    }}
                    className={cn(
                      'flex w-full items-center justify-between rounded-[8px] px-2.5 py-1.5 text-left text-[12px] text-[#63778A] hover:bg-[#EAF0F5] hover:text-[#172B3D]',
                      region.id === st.id && 'bg-[#E8F3F4] text-[#168A96] font-medium'
                    )}
                  >
                    <span className="truncate">{st.name}</span>
                    <span className="font-mono-tabular text-[10px] text-[#8293A3]">
                      {st.code} · {st.districts.length}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {filteredUts.length > 0 && (
              <div className="mt-2">
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#8293A3]">
                  Union Territories ({filteredUts.length})
                </div>
                {filteredUts.map((ut) => (
                  <button
                    key={ut.id}
                    type="button"
                    onClick={() => {
                      setRegionId(ut.id, null);
                      setOpen(false);
                      setQuery('');
                      setDistrictQuery('');
                    }}
                    className={cn(
                      'flex w-full items-center justify-between rounded-[8px] px-2.5 py-1.5 text-left text-[12px] text-[#63778A] hover:bg-[#EAF0F5] hover:text-[#172B3D]',
                      region.id === ut.id && 'bg-[#E8F3F4] text-[#168A96] font-medium'
                    )}
                  >
                    <span className="truncate">{ut.name}</span>
                    <span className="font-mono-tabular text-[10px] text-[#8293A3]">
                      {ut.code} · {ut.districts.length}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
