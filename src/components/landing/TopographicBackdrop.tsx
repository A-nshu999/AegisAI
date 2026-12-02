import React, { useId } from 'react';

/**
 * Lightweight, gradient-free topographic contour and dot-grid layer
 * scoped exclusively to the AegisAI public landing page (#F6F8FB base).
 */
export const TopographicBackdrop: React.FC = () => {
  const gridId = useId();
  const contourId = useId();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      <svg className="h-full w-full opacity-[0.42]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id={gridId} width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1" fill="#CBD5E1" fillOpacity="0.65" />
          </pattern>
          <pattern id={contourId} width="520" height="520" patternUnits="userSpaceOnUse">
            <path
              d="M-40 120 C 80 70, 190 175, 310 110 C 410 55, 480 120, 560 95"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="1"
              strokeOpacity="0.45"
            />
            <path
              d="M-40 175 C 95 125, 200 225, 325 160 C 425 110, 495 165, 560 145"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="0.9"
              strokeOpacity="0.35"
            />
            <path
              d="M-30 330 C 110 290, 210 385, 340 325 C 445 275, 505 340, 560 315"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="1"
              strokeOpacity="0.4"
            />
            <path
              d="M120 430 C 170 390, 250 400, 285 438 C 315 470, 260 510, 195 498 C 135 487, 90 456, 120 430 Z"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="0.85"
              strokeOpacity="0.28"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${gridId})`} />
        <rect width="100%" height="100%" fill={`url(#${contourId})`} />
      </svg>
    </div>
  );
};
