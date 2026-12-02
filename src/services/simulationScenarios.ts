import type { DisasterCategory, SeverityLevel } from '@/config/disasterStyles';

export interface SimulationStage {
  id:
    | 'DATA_INPUT'
    | 'MONITORING_AGENT'
    | 'PREDICTION_AGENT'
    | 'RISK_ASSESSMENT'
    | 'ALERT_GENERATION'
    | 'SOS_REQUEST'
    | 'RESOURCE_ALLOCATION'
    | 'ROUTE_PLANNING'
    | 'SITUATION_REPORT';
  label: string;
  agentName: string;
  detailTemplate: string;
}

export const SIMULATION_PIPELINE_STAGES: SimulationStage[] = [
  { id: 'DATA_INPUT', label: 'Data Input', agentName: 'Ingestion Layer', detailTemplate: 'Validated sensor, weather & satellite payload schema.' },
  { id: 'MONITORING_AGENT', label: 'Monitoring Agent', agentName: 'Monitoring Agent', detailTemplate: 'Detected hazard threshold crossing & flagged active cluster.' },
  { id: 'PREDICTION_AGENT', label: 'Prediction Agent', agentName: 'Prediction Agent', detailTemplate: 'Generated short-horizon trajectory & uncertainty band.' },
  { id: 'RISK_ASSESSMENT', label: 'Risk Assessment', agentName: 'Risk Assessment Agent', detailTemplate: 'Combined hazard intensity with local population & shelter exposure.' },
  { id: 'ALERT_GENERATION', label: 'Alert Generation', agentName: 'Communication Agent', detailTemplate: 'Formatted multilingual-ready advisory draft for authority signoff.' },
  { id: 'SOS_REQUEST', label: 'SOS Request', agentName: 'Incident Verification Agent', detailTemplate: 'Correlated simulated citizen SOS GPS pin with active risk footprint.' },
  { id: 'RESOURCE_ALLOCATION', label: 'Resource Allocation', agentName: 'Resource Allocation Agent', detailTemplate: 'Ranked medical, water & boat staging priorities.' },
  { id: 'ROUTE_PLANNING', label: 'Route Planning', agentName: 'Route Planning Agent', detailTemplate: 'Computed candidate evacuation corridor avoiding primary hazard radius.' },
  { id: 'SITUATION_REPORT', label: 'Situation Report', agentName: 'Report Generation Agent', detailTemplate: 'Compiled simulated bulletin with provenance & limitation caveats.' },
];

export interface SimulationScenario {
  id: string;
  name: string;
  regionId: string;
  regionCode: string;
  regionName: string;
  district: string;
  category: DisasterCategory;
  severity: SeverityLevel;
  lat: number;
  lon: number;
  summary: string;
  triggerMetrics: string;
  simulatedSosCount: number;
  simulatedRiskScore: number;
}

export const INDIA_SIMULATION_SCENARIOS: SimulationScenario[] = [
  {
    id: 'SIM-HIMALAYA-CB',
    name: 'Himalayan Cloudburst & Flash Flood',
    regionId: 'himachal-pradesh',
    regionCode: 'HP',
    regionName: 'Himachal Pradesh',
    district: 'Kullu',
    category: 'cloudburst',
    severity: 'CRITICAL',
    lat: 31.9579,
    lon: 77.1095,
    summary: 'Simulated intense orographic convective cell (>100 mm/hr) above Kullu–Beas river corridor.',
    triggerMetrics: '108 mm/hr rain · Beas stage +2.1m · 3 highway bottlenecks',
    simulatedSosCount: 6,
    simulatedRiskScore: 88,
  },
  {
    id: 'SIM-EAST-CYCLONE',
    name: 'East-Coast Cyclone Landfall',
    regionId: 'andhra-pradesh',
    regionCode: 'AP',
    regionName: 'Andhra Pradesh',
    district: 'Kakinada',
    category: 'cyclone',
    severity: 'CRITICAL',
    lat: 16.9891,
    lon: 82.2475,
    summary: 'Simulated severe cyclonic storm landfall near Kakinada–Godavari delta with 125 km/h gusts.',
    triggerMetrics: '125 km/h wind · 2.4m storm surge est. · 14 coastal shelters staged',
    simulatedSosCount: 9,
    simulatedRiskScore: 91,
  },
  {
    id: 'SIM-METRO-FLOOD',
    name: 'Urban Monsoon Flooding in Metro Basin',
    regionId: 'tamil-nadu',
    regionCode: 'TN',
    regionName: 'Tamil Nadu',
    district: 'Chennai',
    category: 'flood',
    severity: 'HIGH',
    lat: 13.0827,
    lon: 80.2707,
    summary: 'Simulated 210 mm 24-hour northeast monsoon surge across Adyar–Cooum urban drainage wards.',
    triggerMetrics: '210 mm/24h · Reservoir surplus release · 8 low-lying wards',
    simulatedSosCount: 11,
    simulatedRiskScore: 79,
  },
  {
    id: 'SIM-GHATS-SLIDE',
    name: 'Western Ghats Ghat-Corridor Landslide',
    regionId: 'maharashtra',
    regionCode: 'MH',
    regionName: 'Maharashtra',
    district: 'Raigad',
    category: 'landslide',
    severity: 'HIGH',
    lat: 18.5158,
    lon: 73.1822,
    summary: 'Simulated steep-slope failure along Raigad ghat settlement following 5-day saturated monsoon spell.',
    triggerMetrics: '380 mm/72h · Slope index 0.87 · Highway closure alert',
    simulatedSosCount: 4,
    simulatedRiskScore: 82,
  },
  {
    id: 'SIM-THAR-HEAT',
    name: 'Arid Corridor Severe Heatwave Spike',
    regionId: 'rajasthan',
    regionCode: 'RJ',
    regionName: 'Rajasthan',
    district: 'Jaisalmer',
    category: 'heatwave',
    severity: 'HIGH',
    lat: 26.9157,
    lon: 70.9083,
    summary: 'Simulated persistent 48.2°C daytime peak stressing rural water supply & mobile medical response.',
    triggerMetrics: '48.2°C peak · 11% RH · Cooling center surge demand',
    simulatedSosCount: 3,
    simulatedRiskScore: 75,
  },
  {
    id: 'SIM-NE-SEISMIC',
    name: 'North-East Shallow Crustal Seismic Event',
    regionId: 'sikkim',
    regionCode: 'SK',
    regionName: 'Sikkim',
    district: 'Gangtok',
    category: 'earthquake',
    severity: 'CRITICAL',
    lat: 27.3314,
    lon: 88.6138,
    summary: 'Simulated M5.9 shallow earthquake shaking with secondary slope-failure triggers along NH-10.',
    triggerMetrics: 'M5.9 · Depth 12 km · Secondary landslide watch on NH-10',
    simulatedSosCount: 8,
    simulatedRiskScore: 85,
  },
];
