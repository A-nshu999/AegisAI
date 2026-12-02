import React, { useState } from 'react';
import { Play, RefreshCw } from 'lucide-react';
import { useAegis } from '@/context/AegisContext';
import { runFunctionalTestSuite } from '@/services/functionalTests';
import { AuthorityPageHeader, AuthoritySurface } from '@/components/authority/AuthorityPrimitives';
import type { FunctionalTestResult } from '@/types/aegis';
import { cn, formatTimestampCompact } from '@/lib/utils';

export const SystemStatusPage: React.FC = () => {
  const { connectors, refreshFeeds, userRole } = useAegis();
  const [tests, setTests] = useState<FunctionalTestResult[]>([]);
  const [runningTests, setRunningTests] = useState(false);
  const [includeLiveNetwork, setIncludeLiveNetwork] = useState(false);

  const handleRunTests = async () => {
    setRunningTests(true);
    const res = await runFunctionalTestSuite({
      liveNetwork: includeLiveNetwork,
      currentRole: userRole,
    });
    setTests(res);
    setRunningTests(false);
  };

  const passCount = tests.filter((t) => t.status === 'PASS').length;

  return (
    <div className="min-h-full bg-[#0B1220] p-4 text-[#F8FAFC] sm:p-6 space-y-5">
      <AuthorityPageHeader
        title="System Health & Verification Harness"
        subtitle="External connector diagnostics & functional validation checks (TC-01 to TC-12)"
        actions={
          <button
            type="button"
            onClick={refreshFeeds}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#293B52] bg-[#17243A] px-3 text-[12px] font-semibold text-[#F8FAFC] transition-colors hover:border-[#38BDF8] hover:bg-[#20324A]"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>Probe Live Connectors</span>
          </button>
        }
      />

      {/* Connector Health Matrix */}
      <AuthoritySurface className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#293B52] bg-[#111C2E] px-4 py-3">
          <h2 className="font-display text-[14px] font-semibold text-[#F8FAFC]">
            Configured Data Connectors
          </h2>
          <span className="font-mono-tabular text-[11px] text-[#A7B4C7]">
            {connectors.length} SERVICES
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[12px]">
            <thead className="border-b border-[#293B52] bg-[#111C2E]">
              <tr className="text-[11px] font-medium text-[#7C8BA1]">
                <th className="px-4 py-2.5">Service</th>
                <th className="px-3 py-2.5">Endpoint</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Latency</th>
                <th className="px-3 py-2.5 text-right">Records</th>
                <th className="px-4 py-2.5">Freshness / Caveat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#293B52]">
              {connectors.map((c) => (
                <tr key={c.id} className="hover:bg-[#20324A]/50">
                  <td className="px-4 py-2.5 font-medium text-[#F8FAFC] whitespace-nowrap">{c.name}</td>
                  <td className="px-3 py-2.5 max-w-[200px] truncate font-mono-tabular text-[11px] text-[#7C8BA1]" title={c.endpoint}>
                    {c.endpoint}
                  </td>
                  <td className="px-3 py-2.5 font-mono-tabular text-[11px] font-semibold whitespace-nowrap">
                    <span
                      className={cn(
                        c.status === 'LIVE_CONNECTED' && 'text-[#22C55E]',
                        c.status === 'OFFLINE_OR_TIMEOUT' && 'text-[#EF4444]',
                        c.status === 'NOT_CONFIGURED' && 'text-[#F59E0B]'
                      )}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-tabular text-[11px] text-[#38BDF8] whitespace-nowrap">
                    {c.latencyMs !== null ? `${c.latencyMs} ms` : '—'}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-tabular text-[11px] text-[#A7B4C7] whitespace-nowrap">
                    {c.recordCount}
                  </td>
                  <td className="px-4 py-2.5 max-w-[240px] truncate text-[11px] text-[#A7B4C7]" title={`${c.freshnessNote}${c.errorMessage ? ` (${c.errorMessage})` : ''}`}>
                    {c.freshnessNote}
                    {c.errorMessage ? ` (${c.errorMessage})` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AuthoritySurface>

      {/* Interactive Report TC-01..TC-12 Runner */}
      <AuthoritySurface className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#293B52] bg-[#111C2E] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-[14px] font-semibold text-[#F8FAFC]">
              Functional Test Suite (TC-01 to TC-12)
            </h2>
            <span className="rounded-md border border-[#293B52] bg-[#17243A] px-2 py-0.5 font-mono-tabular text-[10px] text-[#38BDF8]">
              {tests.length > 0 ? `${passCount}/${tests.length} PASS` : '12 CASES'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-[12px] text-[#A7B4C7]">
              <input
                type="checkbox"
                checked={includeLiveNetwork}
                onChange={(e) => setIncludeLiveNetwork(e.target.checked)}
                className="accent-[#38BDF8]"
              />
              <span>Probe live USGS/OSRM</span>
            </label>
            <button
              type="button"
              disabled={runningTests}
              onClick={handleRunTests}
              className="aegis-btn-primary inline-flex h-8 items-center gap-1.5 px-3 text-[12px]"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{runningTests ? 'Running...' : 'Run TC-01..TC-12'}</span>
            </button>
          </div>
        </div>

        {tests.length === 0 ? (
          <div className="p-5 text-[12px] text-[#A7B4C7]">
            Click <strong className="text-[#38BDF8]">Run TC-01..TC-12</strong> to execute validation,
            failure-handling, stale-data, and access-control checks and record observed latencies.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[12px]">
              <thead className="border-b border-[#293B52] bg-[#111C2E]">
                <tr className="text-[11px] font-medium text-[#7C8BA1]">
                  <th className="px-4 py-2.5">Test ID</th>
                  <th className="px-3 py-2.5">Scenario</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Duration</th>
                  <th className="px-3 py-2.5">Observed Output</th>
                  <th className="px-4 py-2.5 text-right">Executed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#293B52]">
                {tests.map((t) => (
                  <tr key={t.id} className="hover:bg-[#20324A]/50">
                    <td className="px-4 py-2.5 font-mono-tabular font-semibold text-[#38BDF8]">
                      {t.id}
                    </td>
                    <td className="px-3 py-2.5 text-[#F8FAFC]">{t.scenario}</td>
                    <td className="px-3 py-2.5 font-mono-tabular font-semibold">
                      <span className={t.status === 'PASS' ? 'text-[#22C55E]' : 'text-[#EF4444]'}>
                        {t.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tabular text-[#A7B4C7]">
                      {t.durationMs} ms
                    </td>
                    <td className="px-3 py-2.5 text-[#A7B4C7]">{t.observedResult}</td>
                    <td className="px-4 py-2.5 text-right font-mono-tabular text-[11px] text-[#7C8BA1]">
                      {formatTimestampCompact(t.executedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AuthoritySurface>
    </div>
  );
};
