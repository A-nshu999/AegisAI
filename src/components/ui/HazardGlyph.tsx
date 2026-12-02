import React from 'react';
import { DISASTER_STYLES, type DisasterCategory } from '@/config/disasterStyles';

interface HazardGlyphProps {
  category: DisasterCategory;
  size?: number;
  className?: string;
}

/**
 * Distinct SVG marker geometry per hazard category (Section 2.6.5 & Section 6).
 * Never uses emojis; pairs unique shape with exact centralized disaster colour.
 */
export const HazardGlyph: React.FC<HazardGlyphProps> = ({ category, size = 16, className = '' }) => {
  const spec = DISASTER_STYLES[category] ?? DISASTER_STYLES.other;
  const stroke = spec.needsDarkOutline ? '#050B1F' : spec.color;
  const fill = spec.color;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-label={spec.label}
      className={className}
    >
      {spec.shape === 'concentric' && (
        <>
          <circle cx="12" cy="12" r="9" stroke={fill} strokeWidth="1.6" strokeOpacity="0.45" />
          <circle cx="12" cy="12" r="5.5" stroke={fill} strokeWidth="1.8" />
          <circle cx="12" cy="12" r="2.2" fill={fill} />
        </>
      )}
      {spec.shape === 'slope' && (
        <>
          <path d="M3 19L19 5V19H3Z" fill={fill} fillOpacity="0.3" stroke={fill} strokeWidth="1.8" />
          <circle cx="11" cy="14" r="1.5" fill={fill} />
          <circle cx="15" cy="11" r="1.3" fill={fill} />
        </>
      )}
      {spec.shape === 'droplet' && (
        <>
          <path
            d="M12 3C12 3 6 10.2 6 14.5C6 17.8 8.7 20.5 12 20.5C15.3 20.5 18 17.8 18 14.5C18 10.2 12 3 12 3Z"
            fill={fill}
            fillOpacity="0.35"
            stroke={fill}
            strokeWidth="1.8"
          />
          <path d="M8.5 15.5C9.7 16.8 11 16.8 12 15.8C13 14.8 14.3 14.8 15.5 15.8" stroke="#F8FBFF" strokeWidth="1.3" />
        </>
      )}
      {spec.shape === 'rainbars' && (
        <>
          <path d="M6 11C4.5 11 3.5 9.8 3.5 8.5C3.5 7.1 4.6 6 6 6C6.4 4.2 8 3 10 3C12.3 3 14.2 4.7 14.4 7C16.2 7.2 17.5 8.6 17.5 10.2C17.5 11.8 16.2 13 14.5 13H6" stroke={fill} strokeWidth="1.7" />
          <line x1="7" y1="16" x2="5.5" y2="20" stroke={fill} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="11.5" y1="16" x2="10" y2="20" stroke={fill} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="16" y1="16" x2="14.5" y2="20" stroke={fill} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {spec.shape === 'peak' && (
        <>
          <path d="M3 19L10.5 5L14.5 12L17 8.5L21 19H3Z" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <path d="M8 10L10.5 5L12.5 8.5L10.2 9.5L8 10Z" fill="#050B1F" fillOpacity="0.35" />
        </>
      )}
      {spec.shape === 'flame' && (
        <path
          d="M12.5 2.5C12.5 2.5 17 6.8 17 12.2C17 16.2 14.8 19.5 12 19.5C9.2 19.5 7 16.8 7 13.5C7 10.5 8.8 8.3 9.5 7.5C9.5 9.5 10.8 10.2 10.8 10.2C10.8 10.2 10.2 6 12.5 2.5Z"
          fill={fill}
          fillOpacity="0.4"
          stroke={fill}
          strokeWidth="1.8"
        />
      )}
      {spec.shape === 'cracked_hex' && (
        <>
          <polygon points="12,2.5 20,7 20,17 12,21.5 4,17 4,7" stroke={fill} strokeWidth="1.7" fill={fill} fillOpacity="0.2" />
          <path d="M12 4L10.5 11L13.5 14L11.5 20" stroke={fill} strokeWidth="1.5" />
        </>
      )}
      {spec.shape === 'spiral' && (
        <>
          <circle cx="12" cy="12" r="3" fill={fill} />
          <path d="M12 4C16.5 4 19.5 7.5 19.5 12" stroke={fill} strokeWidth="2" strokeLinecap="round" />
          <path d="M12 20C7.5 20 4.5 16.5 4.5 12" stroke={fill} strokeWidth="2" strokeLinecap="round" />
          <path d="M7.5 6.5C10 4.5 14 4.5 16.5 7" stroke={fill} strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
      {spec.shape === 'thermal' && (
        <>
          <circle cx="12" cy="12" r="4.5" fill={fill} fillOpacity="0.5" stroke={fill} strokeWidth="1.8" />
          <path d="M12 2.5V5.5M12 18.5V21.5M2.5 12H5.5M18.5 12H21.5M5.3 5.3L7.4 7.4M16.6 16.6L18.7 18.7M18.7 5.3L16.6 7.4M7.4 16.6L5.3 18.7" stroke={fill} strokeWidth="1.7" strokeLinecap="round" />
        </>
      )}
      {spec.shape === 'burst' && (
        <>
          <path d="M6.5 13H17.5C19 13 20 11.9 20 10.5C20 9.1 19 8 17.6 7.9C17 5.2 14.6 3.5 12 3.5C9.2 3.5 7 5.6 6.7 8.3C5.2 8.6 4 9.8 4 11.2C4 12.2 5.1 13 6.5 13Z" fill={fill} fillOpacity="0.35" stroke={fill} strokeWidth="1.7" />
          <path d="M8 15L6 20M12 15V21M16 15L18 20" stroke={fill} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {spec.shape === 'bolt' && (
        <path
          d="M13.5 2.5L6 13H11.5L10.5 21.5L18 11H12.5L13.5 2.5Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
      {spec.shape === 'diamond' && (
        <polygon
          points="12,3 21,12 12,21 3,12"
          fill={fill}
          fillOpacity="0.3"
          stroke={fill}
          strokeWidth="1.8"
        />
      )}
    </svg>
  );
};
