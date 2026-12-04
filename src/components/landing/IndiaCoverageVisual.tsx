import React from 'react';

/**
 * Editorial pan-India response showcase for Section A ("One Platform. An Entire Nation.")
 * blending cleanly with the topographic backdrop.
 */
export const IndiaCoverageVisual: React.FC = () => (
  <div className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white/95 p-5 shadow-[0_12px_32px_rgba(23,36,58,0.06)] backdrop-blur-sm sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3 text-[11px] font-medium text-[#52647A]">
      <span className="font-mono-tabular font-semibold tracking-wider text-[#17243A]">
        PAN-INDIA OPERATIONAL REACH
      </span>
      <span className="font-mono-tabular text-[#0F9D91]">28 STATES · 8 UTs</span>
    </div>

    <div className="relative mt-4 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#17243A]">
      <img
        src="/assets/disaster-response/disaster-relief-logistics.jpg"
        alt="Indian Air Force and response personnel unloading emergency relief supplies from a helicopter for rapid regional deployment"
        loading="lazy"
        className="aspect-[16/11] w-full object-cover object-center"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[11px] text-[#52647A]">
        <span>Joint Air &amp; Ground Relief Staging · Illustrative Scenario</span>
        <span className="font-mono-tabular text-[#1769AA]">Ministry of Defence · GODL-India</span>
      </div>
    </div>

    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#52647A]">
      <span>Coastal, Himalayan, Riverine, Arid &amp; Island Zones</span>
      <span className="font-semibold text-[#1769AA]">36 Regions Indexed</span>
    </div>
  </div>
);
