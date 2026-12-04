import React, { useId } from 'react';

/**
 * Refined light topographic intelligence backdrop scoped to the AegisAI landing page (#F6F8FB base):
 * - Crisp slate topographic contour elevation lines
 * - Subtle geographical coordinate dot-grid & crosshair lattice
 * - Low-opacity red radar detection nodes, curved orbital arcs & telemetry coordinates
 */
export const TopographicBackdrop: React.FC = () => {
  const gridId = useId();
  const contourTileId = useId();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle sky-blue & warm radar atmospheric tint on #F6F8FB */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse 58% 45% at 82% 14%, rgba(23, 105, 170, 0.065), transparent 72%)',
            'radial-gradient(ellipse 42% 36% at 88% 44%, rgba(220, 38, 38, 0.04), transparent 70%)',
            'radial-gradient(ellipse 50% 42% at 15% 85%, rgba(15, 157, 145, 0.055), transparent 72%)',
          ].join(', '),
        }}
      />

      {/* Base coordinate grid + repeating topographic contour relief lines */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.62]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id={gridId} width="32" height="32" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1" fill="#94A3B8" fillOpacity="0.45" />
          </pattern>

          <pattern id={contourTileId} width="560" height="560" patternUnits="userSpaceOnUse">
            <path
              d="M-40 120 C 85 65, 200 180, 325 112 C 430 56, 505 124, 595 96"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.05"
              strokeOpacity="0.42"
            />
            <path
              d="M-40 172 C 98 118, 215 232, 340 162 C 445 106, 515 170, 595 144"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="0.9"
              strokeOpacity="0.32"
            />
            <path
              d="M-30 340 C 115 292, 225 400, 360 332 C 470 276, 535 346, 595 318"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1"
              strokeOpacity="0.36"
            />
            <path
              d="M125 445 C 180 400, 270 412, 310 452 C 344 486, 286 530, 212 518 C 146 507, 92 475, 125 445 Z"
              fill="none"
              stroke="#64748B"
              strokeWidth="0.85"
              strokeOpacity="0.24"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${gridId})`} />
        <rect width="100%" height="100%" fill={`url(#${contourTileId})`} />
      </svg>

      {/* Radar telemetry arcs, concentric contours & restrained detection pins */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g stroke="#64748B" fill="none">
          <ellipse cx="1120" cy="295" rx="390" ry="230" strokeOpacity="0.16" strokeWidth="1" />
          <ellipse cx="1120" cy="295" rx="290" ry="170" strokeOpacity="0.13" strokeWidth="0.9" />
          <ellipse cx="1120" cy="295" rx="190" ry="110" strokeOpacity="0.11" strokeWidth="0.85" />
        </g>

        <path
          d="M 615 160 Q 900 78 1190 225"
          fill="none"
          stroke="#DC2626"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <path
          d="M 670 650 Q 985 515 1295 270"
          fill="none"
          stroke="#1769AA"
          strokeOpacity="0.2"
          strokeWidth="0.95"
        />

        <g>
          <circle cx="1190" cy="225" r="20" fill="none" stroke="#DC2626" strokeOpacity="0.22" strokeWidth="1" />
          <circle cx="1190" cy="225" r="3.2" fill="#DC2626" fillOpacity="0.55" />

          <circle cx="615" cy="160" r="14" fill="none" stroke="#DC2626" strokeOpacity="0.18" strokeWidth="0.9" />
          <circle cx="615" cy="160" r="2.6" fill="#DC2626" fillOpacity="0.5" />

          <circle cx="670" cy="650" r="14" fill="none" stroke="#1769AA" strokeOpacity="0.24" strokeWidth="0.9" />
          <circle cx="670" cy="650" r="2.6" fill="#0F9D91" fillOpacity="0.65" />
        </g>

        <g fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#475569" fillOpacity="0.42">
          <text x="1205" y="220">28.61°N · 77.20°E</text>
          <text x="628" y="156">SEC-N · 30.73°N</text>
          <text x="684" y="654">19.07°N · 72.87°E</text>
        </g>
      </svg>
    </div>
  );
};
