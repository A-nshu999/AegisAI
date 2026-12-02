import React from 'react';

/**
 * Authentic Natural Earth relief map showcase of India with coordinate framing
 * for Section A ("One Platform. An Entire Nation.") — gradient-free.
 */
export const IndiaCoverageVisual: React.FC = () => (
  <div className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_12px_32px_rgba(23,36,58,0.06)] sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3 text-[11px] font-medium text-[#52647A]">
      <span className="font-mono-tabular font-semibold tracking-wider text-[#17243A]">
        NATIONAL GEOGRAPHICAL COVERAGE
      </span>
      <span className="font-mono-tabular text-[#0F9D91]">8.4°N – 37.6°N · 68.7°E – 97.2°E</span>
    </div>

    <div className="relative mt-4 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F6F8FB]">
      <img
        src="/assets/disaster-response/india-relief-map.jpg"
        alt="Physical relief map of India illustrating Himalayan, riverine, coastal, arid, and island geography across 28 States and 8 Union Territories"
        loading="lazy"
        className="aspect-[15/14] w-full object-cover object-center"
      />
      <div className="border-t border-[#E2E8F0] bg-white px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#52647A]">
        <span>Natural Earth Physical Relief · 28 States &amp; 8 UTs</span>
        <span className="font-mono-tabular text-[#1769AA]">Wikimedia Commons · CC BY-SA 3.0</span>
      </div>
    </div>

    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#52647A]">
      <span>Coastal, Himalayan, Riverine, Arid &amp; Island Zones</span>
      <span className="font-semibold text-[#1769AA]">Unified Spatial Indexing</span>
    </div>
  </div>
);
