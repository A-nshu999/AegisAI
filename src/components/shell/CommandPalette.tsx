import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Globe, Search, ShieldAlert, Truck, X } from 'lucide-react';
import { ALL_INDIA_REGION, INDIAN_REGIONS } from '@/config/regions';
import { useAegis } from '@/context/AegisContext';

const APP_PAGES = [
  { label: 'Public Landing Page', path: '/', group: 'PUBLIC' },
  { label: 'Public Disaster Explorer', path: '/explore', group: 'PUBLIC' },
  { label: 'Citizen Safety Portal', path: '/citizen', group: 'CITIZEN' },
  { label: 'Command Center', path: '/command', group: 'OVERVIEW' },
  { label: 'Live Disaster Map', path: '/map', group: 'INTELLIGENCE' },
  { label: 'Disaster Events', path: '/events', group: 'INTELLIGENCE' },
  { label: 'Risk Analysis', path: '/risk', group: 'INTELLIGENCE' },
  { label: 'Damage Assessment', path: '/damage', group: 'INTELLIGENCE' },
  { label: 'Incident Management', path: '/incidents', group: 'EMERGENCY' },
  { label: 'SOS Requests', path: '/sos', group: 'EMERGENCY' },
  { label: 'Rescue Teams', path: '/teams', group: 'EMERGENCY' },
  { label: 'Resource Allocation', path: '/resources', group: 'OPERATIONS' },
  { label: 'Evacuation & Rescue Routes', path: '/routes', group: 'OPERATIONS' },
  { label: 'AI Agents', path: '/agents', group: 'AI & INSIGHTS' },
  { label: 'Analytics', path: '/analytics', group: 'AI & INSIGHTS' },
  { label: 'Situation Reports', path: '/reports', group: 'AI & INSIGHTS' },
  { label: 'Emergency Assistant', path: '/assistant', group: 'AI & INSIGHTS' },
  { label: 'Simulation Mode', path: '/simulation', group: 'SIMULATION' },
  { label: 'System Status & Tests', path: '/system', group: 'SYSTEM' },
  { label: 'Settings', path: '/settings', group: 'SYSTEM' },
  { label: 'User Profile', path: '/profile', group: 'SYSTEM' },
];

export const CommandPalette: React.FC = () => {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    setRegionId,
    events,
    incidents,
    rescueTeams,
    setSelectedEventId,
  } = useAegis();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandPaletteOpen]);

  useEffect(() => {
    if (!commandPaletteOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCommandPaletteOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  const q = query.trim().toLowerCase();

  const matchedPages = useMemo(
    () =>
      APP_PAGES.filter(
        (p) => !q || p.label.toLowerCase().includes(q) || p.group.toLowerCase().includes(q)
      ).slice(0, 6),
    [q]
  );

  const matchedRegions = useMemo(
    () =>
      [ALL_INDIA_REGION, ...INDIAN_REGIONS]
        .filter((r) => !q || r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q))
        .slice(0, 6),
    [q]
  );

  const matchedEvents = useMemo(
    () =>
      events
        .filter(
          (e) =>
            !q ||
            e.title.toLowerCase().includes(q) ||
            e.id.toLowerCase().includes(q) ||
            e.regionCode.toLowerCase().includes(q) ||
            e.locationName.toLowerCase().includes(q)
        )
        .slice(0, 5),
    [events, q]
  );

  const matchedIncidents = useMemo(
    () =>
      incidents
        .filter(
          (i) =>
            !q ||
            i.title.toLowerCase().includes(q) ||
            i.id.toLowerCase().includes(q) ||
            i.locationName.toLowerCase().includes(q)
        )
        .slice(0, 4),
    [incidents, q]
  );

  const matchedTeams = useMemo(
    () =>
      rescueTeams
        .filter(
          (t) =>
            !q ||
            t.callsign.toLowerCase().includes(q) ||
            t.id.toLowerCase().includes(q) ||
            t.specialization.toLowerCase().includes(q)
        )
        .slice(0, 4),
    [rescueTeams, q]
  );

  if (!commandPaletteOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-start justify-center bg-[#172B3D]/40 px-4 pt-16 backdrop-blur-sm"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        role="dialog"
        aria-label="Global Command Search"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-[14px] border border-[#D5E0E8] bg-white shadow-[0_24px_56px_rgba(23,43,61,0.18)]"
      >
        <div className="flex items-center gap-2.5 border-b border-[#E4EBF1] px-4 py-3">
          <Search className="h-4 w-4 text-[#168A96]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 36 Indian States/UTs, events, incidents, rescue teams, or pages..."
            className="w-full bg-transparent text-[13px] text-[#172B3D] placeholder-[#8293A3] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(false)}
            aria-label="Close search"
            className="rounded-[6px] border border-[#D5E0E8] bg-[#F1F5F8] p-1.5 text-[#63778A] hover:text-[#172B3D]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-3 space-y-4">
          {matchedPages.length > 0 && (
            <div>
              <div className="px-2 pb-1 font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#8293A3]">
                Navigation Views
              </div>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {matchedPages.map((p) => (
                  <button
                    key={p.path}
                    type="button"
                    onClick={() => {
                      navigate(p.path);
                      setCommandPaletteOpen(false);
                    }}
                    className="flex items-center justify-between rounded-[8px] px-2.5 py-2 text-left text-[12px] text-[#63778A] hover:bg-[#EAF0F5] hover:text-[#172B3D]"
                  >
                    <span className="flex items-center gap-2 font-medium text-[#172B3D]">
                      <Compass className="h-3.5 w-3.5 text-[#168A96]" />
                      {p.label}
                    </span>
                    <span className="font-mono-tabular text-[10px] text-[#8293A3]">{p.group}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedRegions.length > 0 && (
            <div>
              <div className="px-2 pb-1 font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#8293A3]">
                Regions (Scope Switch)
              </div>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {matchedRegions.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setRegionId(r.id, null);
                      setCommandPaletteOpen(false);
                    }}
                    className="flex items-center justify-between rounded-[8px] px-2.5 py-2 text-left text-[12px] text-[#172B3D] hover:bg-[#EAF0F5]"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Globe className="h-3.5 w-3.5 text-[#3678B8]" />
                      <span className="truncate">{r.name}</span>
                    </span>
                    <span className="font-mono-tabular text-[10px] font-semibold text-[#168A96]">
                      {r.code}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedEvents.length > 0 && (
            <div>
              <div className="px-2 pb-1 font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#8293A3]">
                Disaster Events
              </div>
              {matchedEvents.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => {
                    setSelectedEventId(e.id);
                    navigate('/events');
                    setCommandPaletteOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-[8px] px-2.5 py-2 text-left text-[12px] text-[#172B3D] hover:bg-[#EAF0F5]"
                >
                  <span className="flex items-center gap-2 truncate">
                    <ShieldAlert className="h-3.5 w-3.5 text-[#D69A3B]" />
                    <span className="font-mono-tabular text-[11px] font-semibold text-[#3678B8]">
                      {e.id}
                    </span>
                    <span className="truncate">{e.title}</span>
                  </span>
                  <span className="font-mono-tabular text-[10px] text-[#8293A3]">
                    {e.regionCode} · {e.dataClass}
                  </span>
                </button>
              ))}
            </div>
          )}

          {(matchedIncidents.length > 0 || matchedTeams.length > 0) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {matchedIncidents.length > 0 && (
                <div>
                  <div className="px-2 pb-1 font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#8293A3]">
                    Incidents
                  </div>
                  {matchedIncidents.map((inc) => (
                    <button
                      key={inc.id}
                      type="button"
                      onClick={() => {
                        navigate('/incidents');
                        setCommandPaletteOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-[8px] px-2.5 py-1.5 text-left text-[11px] text-[#63778A] hover:bg-[#EAF0F5] hover:text-[#172B3D]"
                    >
                      <span className="truncate">
                        {inc.id} · {inc.title}
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {matchedTeams.length > 0 && (
                <div>
                  <div className="px-2 pb-1 font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#8293A3]">
                    Rescue Teams
                  </div>
                  {matchedTeams.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        navigate('/teams');
                        setCommandPaletteOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-left text-[11px] text-[#63778A] hover:bg-[#EAF0F5] hover:text-[#172B3D]"
                    >
                      <Truck className="h-3 w-3 text-[#329779]" />
                      <span className="font-mono-tabular font-semibold text-[#172B3D]">{t.callsign}</span>
                      <span className="text-[#8293A3]">({t.regionCode})</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
