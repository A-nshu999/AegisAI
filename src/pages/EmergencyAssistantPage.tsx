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
    <div className="flex h-full min-h-0 flex-col gap-5 bg-[#0B1220] p-4 text-[#F8FAFC] sm:p-6">
      <AuthorityPageHeader
        title="Emergency Intelligence Assistant"
        subtitle="Grounded in approved NDMA / IMD guidance · Declines to fabricate unverified local contacts"
        regionCode={region.code}
        regionName={`Context: ${region.name}`}
      />

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[270px_minmax(0,1fr)_280px]">
        {/* Left: Query History & Suggested Queries */}
        <AuthoritySurface className="flex min-h-0 flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#293B52] bg-[#111C2E] px-4 py-3">
            <span className="font-display text-[13px] font-semibold text-[#F8FAFC]">Query Log</span>
            <span className="font-mono-tabular text-[11px] text-[#38BDF8]">{history.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            <div className="space-y-1.5">
              {history.map((item, idx) => (
                <button
                  key={`${item.data.timestamp}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`w-full rounded-lg border p-2.5 text-left text-[11px] transition-colors ${
                    idx === selectedIdx
                      ? 'border-[#38BDF8] bg-[#20324A]'
                      : 'border-[#293B52] bg-[#111C2E] hover:bg-[#20324A]/60'
                  }`}
                >
                  <div className="font-mono-tabular text-[10px] text-[#38BDF8]">
                    {formatTimestampCompact(item.data.timestamp)} · {item.engine}
                  </div>
                  <div className="mt-1 truncate text-[#F8FAFC]">{item.data.query}</div>
                </button>
              ))}
            </div>

            <div className="border-t border-[#293B52] pt-3">
              <div className="mb-2 text-[11px] font-semibold text-[#A7B4C7]">Suggested Briefings</div>
              <div className="space-y-1.5">
                {SUGGESTED_QUERIES.map((sq) => (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => runQuery(sq)}
                    className="w-full rounded-lg border border-[#293B52] bg-[#111C2E] px-2.5 py-2 text-left text-[11px] text-[#A7B4C7] transition-colors hover:border-[#38BDF8] hover:text-[#F8FAFC]"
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
          <div className="flex items-center justify-between border-b border-[#293B52] bg-[#111C2E] px-4 py-3">
            <span className="font-display text-[13px] font-semibold text-[#F8FAFC]">
              Grounded Briefing Output
            </span>
            <span className="font-mono-tabular text-[11px] font-medium text-[#2DD4BF]">
              {activeWrap?.engine || 'RAG SOURCE-LOCKED'}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {activeEntry && (
              <>
                <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-3">
                  <div className="flex items-center justify-between font-mono-tabular text-[10px] text-[#7C8BA1]">
                    <span>QUERY // {activeEntry.regionLabel}</span>
                    <span>{formatTimestampCompact(activeEntry.timestamp)}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-[13px] font-medium text-[#38BDF8]">
                    <Terminal className="h-4 w-4 shrink-0" />
                    <span>{activeEntry.query}</span>
                  </div>
                </div>

                {activeEntry.declinedUnverifiedContact && (
                  <div className="rounded-xl border border-[#F59E0B]/45 bg-[#F59E0B]/10 p-3 text-[12px] text-[#F59E0B]">
                    Safeguard Triggered: Unverified local officer numbers are never fabricated. Verified
                    national helplines (112 / 1078 / 1070 / 1077) are provided below.
                  </div>
                )}

                <div className="rounded-xl border border-[#293B52] bg-[#111C2E] p-4 text-[13px] leading-relaxed text-[#F8FAFC] whitespace-pre-line">
                  {activeEntry.structuredSummary}
                </div>

                <div className="space-y-2.5">
                  <div className="text-[11px] font-semibold text-[#A7B4C7]">
                    Retrieved Guidance Passages &amp; Official Actions ({activeEntry.groundedPassages.length})
                  </div>
                  {activeEntry.groundedPassages.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-[#293B52] bg-[#111C2E] p-3 text-[12px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tabular font-semibold text-[#2DD4BF]">
                          [{p.id}] {p.title}
                        </span>
                        <a
                          href={p.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[#38BDF8] hover:underline"
                        >
                          <span>{p.sourceName}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <ul className="mt-2 space-y-1 text-[#A7B4C7]">
                        {p.actions.map((act, i) => (
                          <li key={i}>• {act}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="font-mono-tabular text-[11px] text-[#7C8BA1]">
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
            className="flex items-center gap-2.5 border-t border-[#293B52] bg-[#111C2E] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about flood, cyclone, earthquake, landslide protocols or helplines..."
              className="h-9 flex-1 rounded-lg border border-[#293B52] bg-[#0B1220] px-3 text-[12px] text-[#F8FAFC] placeholder-[#7C8BA1] focus:border-[#38BDF8] focus:outline-none"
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
          <div className="flex items-center justify-between border-b border-[#293B52] bg-[#111C2E] px-4 py-3">
            <span className="font-display text-[13px] font-semibold text-[#F8FAFC]">
              Regional Context Feed
            </span>
            <span className="font-mono-tabular text-[11px] text-[#38BDF8]">
              {filteredEvents.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-[12px]">
            <div className="rounded-lg border border-[#293B52] bg-[#111C2E] p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#7C8BA1]">
                Active Scope
              </div>
              <div className="mt-1 font-semibold text-[#F8FAFC]">
                {region.name} ({region.code})
              </div>
              <div className="mt-0.5 font-mono-tabular text-[11px] text-[#A7B4C7]">
                {filteredEvents.length} active events · {alerts.length} alerts
              </div>
            </div>
            {filteredEvents.slice(0, 5).map((e) => (
              <div key={e.id} className="rounded-lg border border-[#293B52] bg-[#111C2E] p-2.5">
                <div className="flex justify-between font-mono-tabular text-[10px] text-[#38BDF8]">
                  <span>{e.id}</span>
                  <span>{e.severity}</span>
                </div>
                <div className="mt-1 text-[12px] text-[#F8FAFC]">{e.title}</div>
              </div>
            ))}
          </div>
        </AuthoritySurface>
      </div>
    </div>
  );
};
