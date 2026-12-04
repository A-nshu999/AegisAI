import React, { useState } from 'react';
import { ExternalLink, Send, Terminal } from 'lucide-react';
import { useAegis } from '@/context/AegisContext';
import { queryAssistantApi } from '@/services/api';
import { queryRagAssistant, type AssistantResponse } from '@/services/ragKnowledgeBase';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import { formatTimestampCompact } from '@/lib/utils';

const SUGGESTED_QUERIES = [
  'What are the immediate flood safety actions for citizens?',
  'Summarize cyclone pre-landfall shelter checklist from NDMA/IMD.',
  'What should people do during an earthquake and aftershocks?',
  'Give me landslide warning signs in hilly districts.',
  'What are verified national emergency helpline numbers? Also give local district officer phone.',
];

interface ConsoleEntry {
  data: AssistantResponse;
  engine: string;
  geminiError?: string;
}

export const EmergencyAssistantPage: React.FC = () => {
  const { region, filteredEvents, alerts } = useAegis();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<ConsoleEntry[]>(() => [
    {
      data: queryRagAssistant(
        'What are verified national emergency helpline numbers and current flood protocol?',
        `${region.name} (${region.code})`,
        `${filteredEvents.length} events, ${alerts.length} advisories active.`
      ),
      engine: 'LOCAL_RAG_SEED',
    },
  ]);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const runQuery = async (qText: string) => {
    const trimmed = qText.trim();
    if (!trimmed) return;
    setLoading(true);
    setInput('');
    const contextSummary = `${filteredEvents.length} active/monitored event(s), ${alerts.length} alert(s) in ${region.name} (${region.code}).`;
    const result = await queryAssistantApi({
      query: trimmed,
      regionLabel: `${region.name} (${region.code})`,
      context: contextSummary,
    });
    setHistory((prev) => [
      { data: result.response, engine: result.engine, geminiError: result.geminiError },
      ...prev,
    ]);
    setSelectedIdx(0);
    setLoading(false);
  };

  const activeWrap = history[selectedIdx] ?? history[0];
  const activeEntry = activeWrap?.data;

  return (
    <div className="flex h-full min-h-0 flex-col gap-5 bg-[#F1F5F8] p-4 text-[#172B3D] sm:p-6">
      <AuthorityPageHeader
        eyebrow="AI DECISION SUPPORT"
        title="Emergency Intelligence Assistant"
        subtitle="Grounded in approved NDMA / IMD guidance · Declines to fabricate unverified local contacts"
        regionCode={region.code}
        regionName={`Context: ${region.name}`}
      />

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[270px_minmax(0,1fr)_280px]">
        {/* Left: Query History & Suggested Queries */}
        <AuthoritySurface className="flex min-h-0 flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E4EBF1] bg-white px-4 py-3">
            <span className="font-display text-[13px] font-semibold text-[#172B3D]">Query Log</span>
            <span className="font-mono-tabular text-[11px] font-semibold text-[#7771B9]">{history.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            <div className="space-y-1.5">
              {history.map((item, idx) => (
                <button
                  key={`${item.data.timestamp}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`w-full rounded-[8px] border p-2.5 text-left text-[11px] transition-colors ${
                    idx === selectedIdx
                      ? 'border-[#7771B9] bg-[#F0EFF9]'
                      : 'border-[#D5E0E8] bg-[#F1F5F8] hover:bg-[#EAF0F5]'
                  }`}
                >
                  <div className="font-mono-tabular text-[10px] font-semibold text-[#7771B9]">
                    {formatTimestampCompact(item.data.timestamp)} · {item.engine}
                  </div>
                  <div className="mt-1 truncate font-medium text-[#172B3D]">{item.data.query}</div>
                </button>
              ))}
            </div>

            <div className="border-t border-[#E4EBF1] pt-3">
              <div className="mb-2 text-[11px] font-semibold text-[#63778A]">Suggested Briefings</div>
              <div className="space-y-1.5">
                {SUGGESTED_QUERIES.map((sq) => (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => runQuery(sq)}
                    className="w-full rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 py-2 text-left text-[11px] text-[#63778A] transition-colors hover:border-[#7771B9] hover:bg-[#F0EFF9]/50 hover:text-[#172B3D]"
                  >
                    {sq}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </AuthoritySurface>

        {/* Center: Structured Intelligence Console */}
        <AuthoritySurface className="flex min-h-0 flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E4EBF1] bg-white px-4 py-3">
            <span className="font-display text-[13px] font-semibold text-[#172B3D]">
              Grounded Briefing Output
            </span>
            <span className="rounded-[6px] border border-[#D5D2EE] bg-[#F0EFF9] px-2 py-0.5 font-mono-tabular text-[10px] font-semibold text-[#7771B9]">
              {activeWrap?.engine || 'RAG SOURCE-LOCKED'}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {activeEntry && (
              <>
                <div className="rounded-[12px] border border-[#D5D2EE] bg-[#F0EFF9]/60 p-3">
                  <div className="flex items-center justify-between font-mono-tabular text-[10px] text-[#63778A]">
                    <span>QUERY // {activeEntry.regionLabel}</span>
                    <span>{formatTimestampCompact(activeEntry.timestamp)}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-[13px] font-semibold text-[#7771B9]">
                    <Terminal className="h-4 w-4 shrink-0" />
                    <span>{activeEntry.query}</span>
                  </div>
                </div>

                {activeEntry.declinedUnverifiedContact && (
                  <div className="rounded-[12px] border border-[#EED6AA] bg-[#FBF3E5] p-3 text-[12px] text-[#172B3D]">
                    <strong className="font-semibold text-[#D69A3B]">Safeguard Triggered:</strong> Unverified local officer numbers are never fabricated. Verified
                    national helplines (112 / 1078 / 1070 / 1077) are provided below.
                  </div>
                )}

                <div className="rounded-[12px] border border-[#D5E0E8] bg-[#F1F5F8] p-4 text-[13px] leading-relaxed text-[#172B3D] whitespace-pre-line">
                  {activeEntry.structuredSummary}
                </div>

                <div className="space-y-2.5">
                  <div className="text-[11px] font-semibold text-[#63778A]">
                    Retrieved Guidance Passages &amp; Official Actions ({activeEntry.groundedPassages.length})
                  </div>
                  {activeEntry.groundedPassages.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-[12px] border border-[#D5E0E8] bg-white p-3 text-[12px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tabular font-semibold text-[#168A96]">
                          [{p.id}] {p.title}
                        </span>
                        <a
                          href={p.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono-tabular text-[11px] font-semibold text-[#3678B8] hover:underline"
                        >
                          <span>{p.sourceName}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <ul className="mt-2 space-y-1 text-[#63778A]">
                        {p.actions.map((act, i) => (
                          <li key={i}>• {act}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="font-mono-tabular text-[11px] text-[#8293A3]">
                  {activeEntry.disclaimer}
                </div>
              </>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runQuery(input);
            }}
            className="flex items-center gap-2.5 border-t border-[#E4EBF1] bg-[#EAF0F5]/65 p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about flood, cyclone, earthquake, landslide protocols or helplines..."
              className="h-9 flex-1 rounded-[8px] border border-[#D5E0E8] bg-white px-3 text-[12px] text-[#172B3D] placeholder-[#8293A3] focus:border-[#168A96] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="aegis-btn-primary inline-flex h-9 items-center gap-1.5 px-4 text-[12px]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{loading ? 'Querying...' : 'Execute Query'}</span>
            </button>
          </form>
        </AuthoritySurface>

        {/* Right: Active Regional Context Panel */}
        <AuthoritySurface className="flex min-h-0 flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E4EBF1] bg-white px-4 py-3">
            <span className="font-display text-[13px] font-semibold text-[#172B3D]">
              Regional Context Feed
            </span>
            <span className="font-mono-tabular text-[11px] font-semibold text-[#3678B8]">
              {filteredEvents.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-[12px]">
            <div className="rounded-[8px] border border-[#D5E0E8] bg-[#EAF0F5] p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#63778A]">
                Active Scope
              </div>
              <div className="mt-1 font-semibold text-[#172B3D]">
                {region.name} ({region.code})
              </div>
              <div className="mt-0.5 font-mono-tabular text-[11px] text-[#63778A]">
                {filteredEvents.length} active events · {alerts.length} alerts
              </div>
            </div>
            {filteredEvents.slice(0, 5).map((e) => (
              <div key={e.id} className="rounded-[8px] border border-[#D5E0E8] bg-[#F1F5F8] p-2.5">
                <div className="flex justify-between font-mono-tabular text-[10px]">
                  <span className="font-semibold text-[#3678B8]">{e.id}</span>
                  <span className="font-semibold text-[#63778A]">{e.severity}</span>
                </div>
                <div className="mt-1 text-[12px] font-medium text-[#172B3D]">{e.title}</div>
              </div>
            ))}
          </div>
        </AuthoritySurface>
      </div>
    </div>
  );
};
