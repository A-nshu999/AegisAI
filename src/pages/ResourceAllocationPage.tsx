import React, { useMemo, useState } from 'react';
import { useAegis } from '@/context/AegisContext';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  DataClassBadge,
  EmptyRegionState,
  PanelHeader,
  RegionCodeChip,
} from '@/components/ui/InstrumentPrimitives';
import { cn, formatTimestampCompact } from '@/lib/utils';

const CATEGORY_LABELS: Record<string, string> = {
  medical_supplies: 'Medical Supplies',
  food: 'Food',
  water: 'Water',
  rescue_equipment: 'Rescue Equipment',
  vehicles: 'Vehicles',
  shelters: 'Shelters',
  communication_equipment: 'Comms Equipment',
};

export const ResourceAllocationPage: React.FC = () => {
  const { region, resources, resetToAllIndia } = useAegis();
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(
    resources[0]?.id ?? null
  );
  const [confirmAllocOpen, setConfirmAllocOpen] = useState(false);
  const [approvedLog, setApprovedLog] = useState<
    Record<string, { timestamp: string; note: string }[]>
  >({});

  const prioritized = useMemo(
    () =>
      [...resources].sort(
        (a, b) => Math.max(0, b.required - b.available) - Math.max(0, a.required - a.available)
      ),
    [resources]
  );

  const selectedResource = useMemo(
    () => prioritized.find((r) => r.id === selectedResourceId) ?? prioritized[0] ?? null,
    [prioritized, selectedResourceId]
  );

  const summary = useMemo(() => {
    const totalAvailable = resources.reduce((acc, r) => acc + r.available, 0);
    const totalAllocated = resources.reduce((acc, r) => acc + r.allocated, 0);
    const criticalShortages = resources.filter((r) => r.required - r.available > 0).length;
    return {
      totalResources: resources.length,
      totalAvailable,
      totalAllocated,
      criticalShortages,
    };
  }, [resources]);

  const getPriority = (shortage: number) => {
    if (shortage >= 500) return { label: 'CRITICAL', color: '#D45C61', bg: '#FCEBEC', border: '#F1C6C8' };
    if (shortage > 0) return { label: 'HIGH', color: '#D69A3B', bg: '#FBF3E5', border: '#EED6AA' };
    return { label: 'ADEQUATE', color: '#329779', bg: '#E8F4EF', border: '#BCE2D3' };
  };

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-5 bg-[#F1F5F8] p-5 text-[#172B3D] sm:p-6">
      <AuthorityPageHeader
        eyebrow="LOGISTICS & SUPPLY CHAIN"
        title="Resource Allocation & Logistics"
        subtitle="Depot inventory management, shortage prioritization & authority authorization · Synthetic demonstration stock"
        regionCode={region.code}
        regionName={region.name}
        badges={<DataClassBadge dataClass="DEMO" />}
      />

      {/* Top 4 Summary KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AuthoritySurface className="p-4">
          <div className="text-[12px] font-semibold text-[#63778A]">Total Resource Lines</div>
          <div className="mt-1 font-mono-tabular text-[26px] font-bold text-[#172B3D]">
            {summary.totalResources}
          </div>
          <div className="mt-1 text-[11px] text-[#8293A3]">7 logistics categories</div>
        </AuthoritySurface>
        <AuthoritySurface className="p-4">
          <div className="text-[12px] font-semibold text-[#63778A]">Available Stock (Units)</div>
          <div className="mt-1 font-mono-tabular text-[26px] font-bold text-[#329779]">
            {summary.totalAvailable.toLocaleString()}
          </div>
          <div className="mt-1 text-[11px] text-[#8293A3]">Demo staging inventory</div>
        </AuthoritySurface>
        <AuthoritySurface className="p-4">
          <div className="text-[12px] font-semibold text-[#63778A]">Allocated Stock (Units)</div>
          <div className="mt-1 font-mono-tabular text-[26px] font-bold text-[#3678B8]">
            {summary.totalAllocated.toLocaleString()}
          </div>
          <div className="mt-1 text-[11px] text-[#8293A3]">Committed to districts</div>
        </AuthoritySurface>
        <AuthoritySurface className="p-4">
          <div className="text-[12px] font-semibold text-[#63778A]">Critical Shortages</div>
          <div className="mt-1 font-mono-tabular text-[26px] font-bold text-[#D45C61]">
            {summary.criticalShortages}
          </div>
          <div className="mt-1 text-[11px] text-[#8293A3]">Depots below demand</div>
        </AuthoritySurface>
      </div>

      {prioritized.length === 0 ? (
        <EmptyRegionState regionName={region.name} regionCode={region.code} onReset={resetToAllIndia} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Main Inventory Table */}
          <AuthoritySurface className="overflow-hidden lg:col-span-8">
            <PanelHeader title="Regional Depot Inventory" count={prioritized.length} accentColor="#3678B8" />
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[12px]">
                <thead className="border-b border-[#D5E0E8] bg-[#EAF0F5]">
                  <tr className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.06em] text-[#172B3D]">
                    <th className="px-4 py-3">ID</th>
                    <th className="px-3 py-3">Resource &amp; Category</th>
                    <th className="px-3 py-3">Depot</th>
                    <th className="px-3 py-3 text-right">Available</th>
                    <th className="px-3 py-3 text-right">Allocated</th>
                    <th className="px-3 py-3 text-right">Required</th>
                    <th className="px-3 py-3 text-right">Shortage</th>
                    <th className="px-3 py-3">Balance</th>
                    <th className="px-4 py-3">Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4EBF1] bg-white">
                  {prioritized.map((res) => {
                    const shortage = Math.max(0, res.required - res.available);
                    const prio = getPriority(shortage);
                    const denom = Math.max(res.required, res.available, 1);
                    const allocPct = (res.allocated / denom) * 100;
                    const freePct = (Math.max(0, res.available - res.allocated) / denom) * 100;
                    const shortPct = (shortage / denom) * 100;

                    return (
                      <tr
                        key={res.id}
                        onClick={() => setSelectedResourceId(res.id)}
                        className={cn(
                          'cursor-pointer transition-colors hover:bg-[#F1F5F8]',
                          selectedResource?.id === res.id && 'bg-[#E8F3F4]/70'
                        )}
                      >
                        <td className="px-4 py-3 font-mono-tabular text-[11px] font-semibold text-[#168A96] whitespace-nowrap">
                          {res.id}
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-semibold text-[#172B3D]">{res.label}</div>
                          <div className="text-[11px] text-[#8293A3]">
                            {CATEGORY_LABELS[res.category]}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <RegionCodeChip code={res.regionCode} />
                        </td>
                        <td className="px-3 py-3 text-right font-mono-tabular font-semibold text-[#329779]">
                          {res.available}
                        </td>
                        <td className="px-3 py-3 text-right font-mono-tabular font-semibold text-[#3678B8]">
                          {res.allocated}
                        </td>
                        <td className="px-3 py-3 text-right font-mono-tabular font-medium text-[#172B3D]">
                          {res.required}
                        </td>
                        <td className="px-3 py-3 text-right font-mono-tabular font-semibold text-[#D45C61]">
                          {shortage > 0 ? `-${shortage}` : '0'}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex h-2 w-24 overflow-hidden rounded bg-[#EAF0F5]">
                            <div style={{ width: `${allocPct}%` }} className="bg-[#3678B8]" />
                            <div style={{ width: `${freePct}%` }} className="bg-[#329779]" />
                            <div style={{ width: `${shortPct}%` }} className="bg-[#D45C61]" />
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono-tabular text-[10px] font-semibold">
                          <span
                            className="inline-flex rounded-[6px] border px-2 py-0.5"
                            style={{ color: prio.color, backgroundColor: prio.bg, borderColor: prio.border }}
                          >
                            {prio.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </AuthoritySurface>

          {/* Right Detail Panel */}
          {selectedResource && (
            <AuthoritySurface className="flex flex-col p-4 space-y-4 lg:col-span-4">
              <PanelHeader
                title={`Depot Detail · ${selectedResource.id}`}
                accentColor="#168A96"
                rightSlot={<DataClassBadge dataClass={selectedResource.dataClass} />}
                className="px-0 pt-0 pb-2.5"
              />

              <div>
                <h3 className="font-display text-[17px] font-semibold text-[#172B3D]">
                  {selectedResource.label}
                </h3>
                <p className="mt-0.5 text-[12px] text-[#63778A]">
                  {selectedResource.locationName} ({selectedResource.regionCode})
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-[12px] border border-[#D5E0E8] bg-[#F1F5F8] p-3 text-center">
                <div>
                  <div className="text-[10px] text-[#8293A3]">Available</div>
                  <div className="font-mono-tabular text-[18px] font-bold text-[#329779]">
                    {selectedResource.available}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#8293A3]">Allocated</div>
                  <div className="font-mono-tabular text-[18px] font-bold text-[#3678B8]">
                    {selectedResource.allocated}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#8293A3]">Shortage</div>
                  <div className="font-mono-tabular text-[18px] font-bold text-[#D45C61]">
                    {Math.max(0, selectedResource.required - selectedResource.available)}
                  </div>
                </div>
              </div>

              <div className="rounded-[10px] border border-[#D5E0E8] bg-[#F1F5F8] p-3 text-[12px] space-y-1">
                <div className="font-semibold text-[#172B3D]">Allocation Recommendation</div>
                <p className="text-[#63778A]">
                  {selectedResource.required > selectedResource.available
                    ? `Deficit of ${selectedResource.required - selectedResource.available} ${selectedResource.unit}. Recommend replenishment staging from nearest regional hub pending authority signoff.`
                    : `Depot supply meets current estimated requirement (${selectedResource.unit}).`}
                </p>
                <div className="pt-1 font-mono-tabular text-[10px] text-[#8293A3]">
                  Updated: {formatTimestampCompact(selectedResource.lastUpdated)} · {selectedResource.source}
                </div>
              </div>

              <div>
                <div className="aegis-label mb-1.5">Movement &amp; Approval Log</div>
                <div className="space-y-1.5 text-[11px]">
                  {(approvedLog[selectedResource.id] || []).length === 0 ? (
                    <div className="text-[#8293A3]">No stock movements authorized this session.</div>
                  ) : (
                    approvedLog[selectedResource.id].map((entry, idx) => (
                      <div
                        key={idx}
                        className="rounded-[8px] border border-[#BCE2D3] bg-[#E8F4EF] p-2 text-[#329779]"
                      >
                        <div className="font-mono-tabular text-[10px]">
                          {formatTimestampCompact(entry.timestamp)}
                        </div>
                        <div>{entry.note}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setConfirmAllocOpen(true)}
                className="aegis-btn-primary w-full py-2.5 text-[12px]"
              >
                Authorize Stock Movement
              </button>
            </AuthoritySurface>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmAllocOpen}
        title="Authorize Resource Movement"
        description={
          selectedResource
            ? `Approve staging recommendation for ${selectedResource.label} at ${selectedResource.locationName}? Note: synthetic demonstration inventory only.`
            : ''
        }
        confirmLabel="Authorize Movement"
        onConfirm={() => {
          if (selectedResource) {
            setApprovedLog((prev) => ({
              ...prev,
              [selectedResource.id]: [
                {
                  timestamp: new Date().toISOString(),
                  note: `Authority authorized staging review for ${selectedResource.label} (Demo log).`,
                },
                ...(prev[selectedResource.id] || []),
              ],
            }));
          }
          setConfirmAllocOpen(false);
        }}
        onCancel={() => setConfirmAllocOpen(false)}
      />
    </div>
  );
};
