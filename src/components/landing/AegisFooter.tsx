import React from 'react';
import { Link } from 'react-router-dom';
import { AegisLogo } from '@/components/brand/AegisLogo';

const PLATFORM_LINKS = [
  { label: 'Disaster Map', to: '/explore' },
  { label: 'Citizen Portal', to: '/citizen' },
  { label: 'Authority Portal', to: '/command' },
  { label: 'Evacuation Routes', to: '/routes' },
];

const SOURCE_LINKS = [
  { label: 'USGS & NASA FIRMS', href: 'https://earthquake.usgs.gov/' },
  { label: 'Copernicus Sentinel-2', href: 'https://shapps.dataspace.copernicus.eu/dashboard/' },
  { label: 'Open-Meteo Weather', href: 'https://open-meteo.com/' },
  { label: 'OpenStreetMap', href: 'https://www.openstreetmap.org/copyright' },
];

export const AegisFooter: React.FC = () => {
  return (
    <footer className="relative z-10 overflow-hidden border-t border-[#E2E8F0] bg-[#F6F8FB]/92 pt-12 text-[#52647A] backdrop-blur-sm sm:pt-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Compact Northwind-inspired Upper Grid */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          {/* LEFT — BRAND & CONCISE METADATA */}
          <div className="md:col-span-5 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <AegisLogo size={24} tone="light" className="shrink-0" />
              <span className="font-display text-[17px] font-semibold tracking-tight text-[#17243A]">
                Aegis<span className="text-[#1769AA]">AI</span>
              </span>
            </div>

            <p className="max-w-xs text-[13px] leading-[1.6] text-[#52647A]">
              Pan-India disaster intelligence, risk framing, and emergency response coordination
              across 28 States &amp; 8 UTs.
            </p>

            <div className="flex items-center gap-2 pt-0.5 text-[11.5px] text-[#52647A]">
              <span className="h-2 w-2 rounded-full bg-[#0F9D91]" />
              <span>Academic Prototype · Emergency Dial 112 / 1078</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 font-mono-tabular text-[11px] text-[#64748B]">
              <span>© 2026 AegisAI</span>
              <span>Illustrative imagery only</span>
            </div>
          </div>

          {/* RIGHT — 3 COMPACT CLEAN COLUMNS */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
                Platform
              </h3>
              <ul className="mt-3.5 space-y-2 text-[13px]">
                {PLATFORM_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-[#17243A]/85 transition-colors hover:text-[#1769AA]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
                Data &amp; Sources
              </h3>
              <ul className="mt-3.5 space-y-2 text-[13px]">
                {SOURCE_LINKS.map((src) => (
                  <li key={src.label}>
                    <a
                      href={src.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#17243A]/85 transition-colors hover:text-[#1769AA]"
                    >
                      {src.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
                Trust &amp; Info
              </h3>
              <ul className="mt-3.5 space-y-2 text-[13px]">
                <li>
                  <Link
                    to="/system"
                    className="text-[#17243A]/85 transition-colors hover:text-[#0F9D91]"
                  >
                    System Health
                  </Link>
                </li>
                <li>
                  <a
                    href="#workflow"
                    className="text-[#17243A]/85 transition-colors hover:text-[#1769AA]"
                  >
                    How It Works
                  </a>
                </li>
                <li>
                  <a
                    href="#india-scope"
                    className="text-[#17243A]/85 transition-colors hover:text-[#1769AA]"
                  >
                    Attributions
                  </a>
                </li>
                <li>
                  <span
                    className="text-[12px] text-[#64748B]"
                    title="Decision-support prototype; always follow official government alerts."
                  >
                    Non-official Prototype
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* CLEAN NORTHWIND-STYLE SOFT FADED SIGNATURE WORDMARK */}
      <div className="mx-auto mt-8 max-w-[1440px] overflow-hidden px-2 sm:mt-10 sm:px-6">
        <div
          aria-label="AegisAI"
          style={{ fontSize: 'clamp(3.6rem, 18.5vw, 15.5rem)' }}
          className="-mb-[0.12em] w-full select-none whitespace-nowrap text-center font-sans font-normal leading-[0.86] tracking-[-0.03em] bg-gradient-to-b from-[#94A3B8]/65 via-[#94A3B8]/35 to-transparent bg-clip-text text-transparent"
        >
          AegisAI
        </div>
      </div>
    </footer>
  );
};
