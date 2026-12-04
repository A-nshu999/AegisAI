import React from 'react';

interface AegisLogoProps {
  size?: number;
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Custom geometric AegisAI brand mark:
 * Combines an architectural apex "A" frame, an intersecting topographic contour arc,
 * and a restrained radar detection focal point.
 */
export const AegisLogo: React.FC<AegisLogoProps> = ({
  size = 32,
  tone = 'dark',
  className = '',
}) => {
  const frameStroke = tone === 'dark' ? '#F2F5F7' : '#101820';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Restrained geometric containment ring */}
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="8"
        stroke={frameStroke}
        strokeOpacity="0.16"
        strokeWidth="1.2"
      />

      {/* Subtle topographic horizon contour arcs */}
      <path
        d="M5 24.5C10.2 21.8 14.2 21.2 18 21.2C21.8 21.2 25.8 21.8 31 24.5"
        stroke="#25B8A9"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      <path
        d="M7 28.5C11.4 26.7 14.7 26.2 18 26.2C21.3 26.2 24.6 26.7 29 28.5"
        stroke="#3997D5"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />

      {/* Architectural letter-A apex geometry */}
      <path
        d="M9.5 27.5L17.1 8.5C17.45 7.65 18.55 7.65 18.9 8.5L26.5 27.5"
        stroke={frameStroke}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Crossbar vector */}
      <path
        d="M12.6 20.5H23.4"
        stroke="#3997D5"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Subtle radar detection telemetry pin & ring */}
      <circle
        cx="18"
        cy="14.2"
        r="4.2"
        stroke="#25B8A9"
        strokeOpacity="0.4"
        strokeWidth="1"
      />
      <circle cx="18" cy="14.2" r="2" fill="#E64B4B" />
    </svg>
  );
};
