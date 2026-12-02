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
    <div className="mx-auto flex max-w-[1600px] flex-col gap-4 p-5 sm:p-6">
      <AuthorityPageHeader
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

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT: Report Directory */}
        <AuthoritySurface className="flex h-[580px] flex-col overflow-hidden lg:col-span-4">
          <PanelHeader title="Report Directory" count={situationReports.length} />
          <div className="flex-1 divide-y divide-[#293B52] overflow-y-auto">
            {situationReports.map((rep) => (
              <button
                key={rep.id}
                type="button"
                onClick={() => setSelectedId(rep.id)}
                className={cn(
                  'w-full p-4 text-left transition-colors hover:bg-[#20324A]/65',
                  activeReport?.id === rep.id && 'bg-[#20324A]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-[11px] font-semibold text-[#38BDF8]">
                    {rep.id}
                  </span>
                  <RegionCodeChip code={rep.regionCode} />
                </div>
                <div className="mt-1 font-medium text-[#F8FAFC] text-[13px]">{rep.title}</div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#A7B4C7]">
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
              rightSlot={
                <div className="flex items-center gap-2">
                  <DataClassBadge dataClass={activeReport.dataClass} />
                  <button
                    type="button"
                    onClick={downloadMarkdown}
                    className="aegis-btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
                  >
                    <Download className="h-3 w-3 text-[#38BDF8]" />
                    <span>.MD</span>
                  </button>
                  <button
                    type="button"
                    onClick={downloadJson}
                    className="aegis-btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
                  >
                    <Download className="h-3 w-3 text-[#2DD4BF]" />
                    <span>.JSON</span>
                  </button>
                </div>
              }
            />

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-[13px]">
              <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-4">
                <div className="font-mono-tabular text-[10px] tracking-widest text-[#38BDF8]">
                  {activeReport.classificationLine}
                </div>
                <h2 className="mt-1 font-display text-[20px] font-bold text-[#F8FAFC]">
                  {activeReport.title}
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#293B52] pt-3 font-mono-tabular text-[11px] sm:grid-cols-4">
                  <div>
                    <span className="text-[#7C8BA1]">ID: </span>
                    <span className="text-[#38BDF8]">{activeReport.id}</span>
                  </div>
                  <div>
                    <span className="text-[#7C8BA1]">Region: </span>
                    <span className="text-[#F8FAFC]">{activeReport.regionCode}</span>
                  </div>
                  <div>
                    <span className="text-[#7C8BA1]">Author: </span>
                    <span className="text-[#2DD4BF]">Report Agent</span>
                  </div>
                  <div>
                    <span className="text-[#7C8BA1]">Issued: </span>
                    <span className="text-[#F8FAFC]">{formatTimestampCompact(activeReport.generatedAt)}</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="aegis-label mb-1.5">1. Executive Summary</div>
                <p className="leading-relaxed text-[#A7B4C7]">{activeReport.summary}</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-4">
                  <div className="aegis-label mb-2">2. Affected Locations</div>
                  <ul className="space-y-1.5 text-[12px] text-[#A7B4C7]">
                    {activeReport.affectedLocations.map((loc, i) => (
                      <li key={i}>• {loc}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-4 space-y-2 text-[12px]">
                  <div className="aegis-label">3. Operations &amp; Risk Summary</div>
                  <div className="text-[#A7B4C7]">
                    <strong className="text-[#F8FAFC]">Risk:</strong> {activeReport.riskSummary}
                  </div>
                  <div className="text-[#A7B4C7]">
                    <strong className="text-[#F8FAFC]">Incidents:</strong> {activeReport.incidentSummary}
                  </div>
                  <div className="text-[#A7B4C7]">
                    <strong className="text-[#F8FAFC]">Rescue:</strong> {activeReport.rescueStatus}
                  </div>
                  <div className="text-[#A7B4C7]">
                    <strong className="text-[#F8FAFC]">Resources:</strong> {activeReport.resourceStatus}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-4">
                <div className="aegis-label text-[#FBBF24] mb-1.5">
                  4. Unresolved Information &amp; Data Gaps
                </div>
                <ul className="space-y-1 text-[12px] text-[#FBBF24]">
                  {activeReport.unresolvedGaps.map((g, i) => (
                    <li key={i}>• {g}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="aegis-label mb-1.5">5. Recommendations (For Human Review)</div>
                <ul className="space-y-1 text-[12px] text-[#A7B4C7]">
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
