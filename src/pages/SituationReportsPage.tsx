import React, { useState } from 'react';
import { Download, FilePlus2 } from 'lucide-react';
import { useAegis } from '@/context/AegisContext';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import {
  DataClassBadge,
  PanelHeader,
  RegionCodeChip,
} from '@/components/ui/InstrumentPrimitives';
import { cn, formatTimestampCompact } from '@/lib/utils';

export const SituationReportsPage: React.FC = () => {
  const { region, situationReports, generateSituationReport } = useAegis();
  const [selectedId, setSelectedId] = useState<string>(situationReports[0]?.id ?? '');

  const activeReport =
    situationReports.find((r) => r.id === selectedId) ?? situationReports[0] ?? null;

  const handleGenerate = () => {
    const created = generateSituationReport();
    setSelectedId(created.id);
  };

  const downloadMarkdown = () => {
    if (!activeReport) return;
    const md = [
      `# ${activeReport.title}`,
      `**Report ID:** ${activeReport.id}  `,
      `**Region:** ${activeReport.regionName} (${activeReport.regionCode})  `,
      `**Generated:** ${activeReport.generatedAt}  `,
      `**Status:** ${activeReport.status} (${activeReport.dataClass})`,
      '',
      `> ${activeReport.classificationLine}`,
      '',
      `## Executive Summary`,
      activeReport.summary,
      '',
      `## Affected Locations`,
      ...activeReport.affectedLocations.map((l) => `- ${l}`),
      '',
      `## Operations Summary`,
      `- Risk: ${activeReport.riskSummary}`,
      `- Incidents: ${activeReport.incidentSummary}`,
      `- Rescue: ${activeReport.rescueStatus}`,
      `- Resources: ${activeReport.resourceStatus}`,
      '',
      `## Unresolved Information & Data Gaps`,
      ...activeReport.unresolvedGaps.map((g) => `- ${g}`),
      '',
      `## Recommendations`,
      ...activeReport.recommendations.map((r) => `- ${r}`),
    ].join('\n');
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeReport.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadJson = () => {
    if (!activeReport) return;
    const blob = new Blob([JSON.stringify(activeReport, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeReport.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-5 bg-[#F1F5F8] p-5 text-[#172B3D] sm:p-6">
      <AuthorityPageHeader
        eyebrow="INTELLIGENCE REPORTING"
        title="Situation Reports & Bulletins"
        subtitle="Structured operational summaries preserving timestamps, data provenance, and explicit gaps"
        regionCode={region.code}
        regionName={region.name}
        actions={
          <button
            type="button"
            onClick={handleGenerate}
            className="aegis-btn-primary flex items-center gap-1.5 px-3.5 py-2 text-[12px]"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>Generate Bulletin ({region.code})</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT: Report Directory */}
        <AuthoritySurface className="flex h-[580px] flex-col overflow-hidden lg:col-span-4">
          <PanelHeader title="Report Directory" count={situationReports.length} accentColor="#7771B9" />
          <div className="flex-1 divide-y divide-[#E4EBF1] overflow-y-auto">
            {situationReports.map((rep) => (
              <button
                key={rep.id}
                type="button"
                onClick={() => setSelectedId(rep.id)}
                className={cn(
                  'w-full p-4 text-left transition-colors hover:bg-[#F1F5F8]',
                  activeReport?.id === rep.id && 'bg-[#F0EFF9]/70 border-l-2 border-l-[#7771B9]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-[11px] font-semibold text-[#7771B9]">
                    {rep.id}
                  </span>
                  <RegionCodeChip code={rep.regionCode} />
                </div>
                <div className="mt-1 font-semibold text-[#172B3D] text-[13px]">{rep.title}</div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#63778A]">
                  <span>{rep.disasterType} · {rep.status}</span>
                  <span>{formatTimestampCompact(rep.generatedAt)}</span>
                </div>
              </button>
            ))}
          </div>
        </AuthoritySurface>

        {/* RIGHT: Structured Bulletin Preview */}
        {activeReport && (
          <AuthoritySurface className="flex h-[580px] flex-col overflow-hidden lg:col-span-8">
            <PanelHeader
              title="Structured Report Preview"
              accentColor="#3678B8"
              rightSlot={
                <div className="flex items-center gap-2">
                  <DataClassBadge dataClass={activeReport.dataClass} />
                  <button
                    type="button"
                    onClick={downloadMarkdown}
                    className="aegis-btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
                  >
                    <Download className="h-3 w-3 text-[#7771B9]" />
                    <span>.MD</span>
                  </button>
                  <button
                    type="button"
                    onClick={downloadJson}
                    className="aegis-btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
                  >
                    <Download className="h-3 w-3 text-[#168A96]" />
                    <span>.JSON</span>
                  </button>
                </div>
              }
            />

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-[13px]">
              <div className="rounded-[12px] border border-[#D5E0E8] bg-[#EAF0F5]/65 p-4">
                <div className="font-mono-tabular text-[10px] font-semibold tracking-widest text-[#7771B9]">
                  {activeReport.classificationLine}
                </div>
                <h2 className="mt-1 font-display text-[20px] font-bold text-[#172B3D]">
                  {activeReport.title}
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#D5E0E8] pt-3 font-mono-tabular text-[11px] sm:grid-cols-4">
                  <div>
                    <span className="text-[#8293A3]">ID: </span>
                    <span className="font-semibold text-[#3678B8]">{activeReport.id}</span>
                  </div>
                  <div>
                    <span className="text-[#8293A3]">Region: </span>
                    <span className="font-semibold text-[#172B3D]">{activeReport.regionCode}</span>
                  </div>
                  <div>
                    <span className="text-[#8293A3]">Author: </span>
                    <span className="font-semibold text-[#7771B9]">Report Agent</span>
                  </div>
                  <div>
                    <span className="text-[#8293A3]">Issued: </span>
                    <span className="text-[#172B3D]">{formatTimestampCompact(activeReport.generatedAt)}</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="aegis-label mb-1.5">1. Executive Summary</div>
                <p className="leading-relaxed text-[#63778A]">{activeReport.summary}</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-[12px] border border-[#D5E0E8] bg-[#F1F5F8] p-4">
                  <div className="aegis-label mb-2">2. Affected Locations</div>
                  <ul className="space-y-1.5 text-[12px] text-[#63778A]">
                    {activeReport.affectedLocations.map((loc, i) => (
                      <li key={i}>• {loc}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[12px] border border-[#D5E0E8] bg-[#F1F5F8] p-4 space-y-2 text-[12px]">
                  <div className="aegis-label">3. Operations &amp; Risk Summary</div>
                  <div className="text-[#63778A]">
                    <strong className="text-[#172B3D]">Risk:</strong> {activeReport.riskSummary}
                  </div>
                  <div className="text-[#63778A]">
                    <strong className="text-[#172B3D]">Incidents:</strong> {activeReport.incidentSummary}
                  </div>
                  <div className="text-[#63778A]">
                    <strong className="text-[#172B3D]">Rescue:</strong> {activeReport.rescueStatus}
                  </div>
                  <div className="text-[#63778A]">
                    <strong className="text-[#172B3D]">Resources:</strong> {activeReport.resourceStatus}
                  </div>
                </div>
              </div>

              <div className="rounded-[12px] border border-[#EED6AA] bg-[#FBF3E5] p-4">
                <div className="mb-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#D69A3B]">
                  4. Unresolved Information &amp; Data Gaps
                </div>
                <ul className="space-y-1 text-[12px] text-[#172B3D]">
                  {activeReport.unresolvedGaps.map((g, i) => (
                    <li key={i}>• {g}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="aegis-label mb-1.5">5. Recommendations (For Human Review)</div>
                <ul className="space-y-1 text-[12px] text-[#63778A]">
                  {activeReport.recommendations.map((rec, i) => (
                    <li key={i}>• {rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          </AuthoritySurface>
        )}
      </div>
    </div>
  );
};
