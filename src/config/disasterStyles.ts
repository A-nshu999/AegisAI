export type DisasterCategory =
  | 'earthquake'
  | 'landslide'
  | 'flood'
  | 'heavy_rainfall'
  | 'avalanche'
  | 'wildfire'
  | 'drought'
  | 'cyclone'
  | 'heatwave'
  | 'cloudburst'
  | 'lightning'
  | 'other';

export type SeverityLevel = 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';

export type DataClassification = 'LIVE' | 'HISTORICAL' | 'PREDICTED' | 'DEMO' | 'SIMULATION';

export interface DisasterStyleConfig {
  id: DisasterCategory;
  label: string;
  shortLabel: string;
  color: string;
  needsDarkOutline?: boolean;
  shape:
    | 'concentric'
    | 'slope'
    | 'droplet'
    | 'rainbars'
    | 'peak'
    | 'flame'
    | 'cracked_hex'
    | 'spiral'
    | 'thermal'
    | 'burst'
    | 'bolt'
    | 'diamond';
}

export const DISASTER_STYLES: Record<DisasterCategory, DisasterStyleConfig> = {
  earthquake: {
    id: 'earthquake',
    label: 'Earthquakes',
    shortLabel: 'EQK',
    color: '#C084FC',
    shape: 'concentric',
  },
  landslide: {
    id: 'landslide',
    label: 'Landslides',
    shortLabel: 'LND',
    color: '#A16207',
    shape: 'slope',
  },
  flood: {
    id: 'flood',
    label: 'Floods',
    shortLabel: 'FLD',
    color: '#168BFF',
    shape: 'droplet',
  },
  heavy_rainfall: {
    id: 'heavy_rainfall',
    label: 'Heavy Rainfall',
    shortLabel: 'RNF',
    color: '#22D3EE',
    shape: 'rainbars',
  },
  avalanche: {
    id: 'avalanche',
    label: 'Avalanches',
    shortLabel: 'AVL',
    color: '#F1F5F9',
    needsDarkOutline: true,
    shape: 'peak',
  },
  wildfire: {
    id: 'wildfire',
    label: 'Wildfires / Forest Fires',
    shortLabel: 'WFR',
    color: '#FF4D24',
    shape: 'flame',
  },
  drought: {
    id: 'drought',
    label: 'Droughts',
    shortLabel: 'DRT',
    color: '#D4A017',
    shape: 'cracked_hex',
  },
  cyclone: {
    id: 'cyclone',
    label: 'Cyclones',
    shortLabel: 'CYC',
    color: '#EC4899',
    shape: 'spiral',
  },
  heatwave: {
    id: 'heatwave',
    label: 'Heatwaves',
    shortLabel: 'HTW',
    color: '#FF8C00',
    shape: 'thermal',
  },
  cloudburst: {
    id: 'cloudburst',
    label: 'Cloudbursts',
    shortLabel: 'CLB',
    color: '#6366F1',
    shape: 'burst',
  },
  lightning: {
    id: 'lightning',
    label: 'Lightning / Thunderstorms',
    shortLabel: 'LTN',
    color: '#FACC15',
    needsDarkOutline: true,
    shape: 'bolt',
  },
  other: {
    id: 'other',
    label: 'Other',
    shortLabel: 'OTH',
    color: '#94A3B8',
    shape: 'diamond',
  },
};

export const DISASTER_CATEGORY_LIST: DisasterStyleConfig[] = Object.values(DISASTER_STYLES);

export interface SeverityStyleConfig {
  level: SeverityLevel;
  label: string;
  color: string;
  bgTint: string;
  borderColor: string;
  ringDescription: string;
  rank: number;
}

export const SEVERITY_STYLES: Record<SeverityLevel, SeverityStyleConfig> = {
  CRITICAL: {
    level: 'CRITICAL',
    label: 'Critical',
    color: '#FF3B4E',
    bgTint: 'rgba(255, 59, 78, 0.14)',
    borderColor: 'rgba(255, 59, 78, 0.65)',
    ringDescription: 'Double solid red ring + ! glyph (pulsing)',
    rank: 4,
  },
  HIGH: {
    level: 'HIGH',
    label: 'High',
    color: '#FF7A1A',
    bgTint: 'rgba(255, 122, 26, 0.14)',
    borderColor: 'rgba(255, 122, 26, 0.55)',
    ringDescription: 'Solid orange ring',
    rank: 3,
  },
  MODERATE: {
    level: 'MODERATE',
    label: 'Moderate',
    color: '#FFC21A',
    bgTint: 'rgba(255, 194, 26, 0.12)',
    borderColor: 'rgba(255, 194, 26, 0.45)',
    ringDescription: 'Single thin amber ring',
    rank: 2,
  },
  LOW: {
    level: 'LOW',
    label: 'Low',
    color: '#2EE56F',
    bgTint: 'rgba(46, 229, 111, 0.12)',
    borderColor: 'rgba(46, 229, 111, 0.45)',
    ringDescription: 'Dotted green ring',
    rank: 1,
  },
};
