import type { DisasterCategory } from '@/config/disasterStyles';

export interface KnowledgePassage {
  id: string;
  topic: DisasterCategory | 'general' | 'sos';
  title: string;
  sourceName: string;
  sourceUrl: string;
  content: string;
  actions: string[];
}

export const APPROVED_GUIDANCE_KB: KnowledgePassage[] = [
  {
    id: 'NDMA-FLOOD-01',
    topic: 'flood',
    title: 'Flood & Flash Flood Safety Protocol',
    sourceName: 'National Disaster Management Authority (NDMA)',
    sourceUrl: 'https://ndma.gov.in/Natural-Hazards/Floods',
    content:
      'During flood or flash-flood warnings, disconnect electrical appliances if safe, avoid walking or driving through moving floodwater (15 cm can knock a person down; 60 cm can carry away vehicles), and relocate promptly to designated relief shelters on higher ground.',
    actions: [
      'Move to elevated ground or upper stories; never shelter in basements.',
      'Do not cross flooded causeways, bridges, or fast-flowing drains.',
      'Boil or chlorinate drinking water and use ORS if contaminated water exposure occurs.',
    ],
  },
  {
    id: 'NDMA-CYCLONE-02',
    topic: 'cyclone',
    title: 'Cyclone Pre-Landfall & Shelter Guidance',
    sourceName: 'NDMA & India Meteorological Department (IMD)',
    sourceUrl: 'https://mausam.imd.gov.in/',
    content:
      'Monitor official IMD cyclone bulletins and district collector evacuation orders. Do not venture out during the calm "eye" of the cyclone, as destructive winds resume abruptly from the opposite direction.',
    actions: [
      'Keep emergency kit ready: torch, power bank, dry rations, drinking water, essential medicines, ID documents in waterproof pouch.',
      'Move from thatched or vulnerable coastal structures to engineered Multipurpose Cyclone Shelters before gale onset.',
      'Stay clear of downed power lines and damaged trees after storm passage.',
    ],
  },
  {
    id: 'NDMA-EQ-03',
    topic: 'earthquake',
    title: 'Earthquake Drop-Cover-Hold & Post-Shaking Actions',
    sourceName: 'National Disaster Management Authority (NDMA)',
    sourceUrl: 'https://ndma.gov.in/Natural-Hazards/Earthquakes',
    content:
      'During shaking, execute DROP, COVER under a sturdy table or desk away from glass/heavy shelves, and HOLD ON until shaking stops. Do not use elevators; evacuate via stairs once safe to open ground away from buildings and overhead cables.',
    actions: [
      'Expect aftershocks; avoid re-entering cracked or tilted structures until inspected.',
      'Shut off LPG/gas supply valves if smell of gas is detected; do not use open flames.',
      'Use SMS or data messaging rather than voice calls to keep emergency lines clear.',
    ],
  },
  {
    id: 'NDMA-LND-04',
    topic: 'landslide',
    title: 'Landslide & Cloudburst Warning Signs',
    sourceName: 'NDMA / Geological Survey of India',
    sourceUrl: 'https://ndma.gov.in/Natural-Hazards/Landslides',
    content:
      'Sudden muddy water in mountain streams, unusual rumbling sounds, tilting trees/utility poles, or fresh cracks on hill slopes and roads indicate imminent slope failure. Evacuate perpendicular to the slide path immediately.',
    actions: [
      'Avoid sleeping or sheltering along steep cut slopes or seasonal nallahs during heavy rain.',
      'Do not attempt to cross debris slides in vehicles; watch for secondary slides.',
    ],
  },
  {
    id: 'NDMA-HEAT-05',
    topic: 'heatwave',
    title: 'Severe Heatwave & Heat-Stroke First Aid',
    sourceName: 'NDMA Heatwave Action Plan',
    sourceUrl: 'https://ndma.gov.in/Natural-Hazards/Heat-Wave',
    content:
      'Avoid direct sun exposure between 12:00 and 15:00 IST. Heat stroke is a medical emergency characterized by high body temperature (>40°C), altered mental state, or dry/flushed skin — cool the person rapidly with wet cloths/ice packs at neck, armpits, and groin and seek immediate hospital care.',
    actions: [
      'Hydrate frequently with water, ORS, buttermilk, or lemon water even if not thirsty.',
      'Wear loose, light-coloured cotton clothing and cover head outdoors.',
    ],
  },
  {
    id: 'NDMA-SOS-06',
    topic: 'sos',
    title: 'Verified National Emergency Helpline Numbers (India)',
    sourceName: 'Ministry of Home Affairs / NDMA India',
    sourceUrl: 'https://ndma.gov.in/',
    content:
      'In a real emergency in India, always contact official emergency services directly. AegisAI is a prototype decision-support platform and does NOT replace ERSS 112 dispatch.',
    actions: [
      '112 — National Emergency Response Support System (Police, Fire, Medical, Rescue)',
      '1078 — NDMA Disaster Helpline (National) / 1070 (State EOC) / 1077 (District EOC)',
      '108 — Emergency Medical / Ambulance Services (State-wide)',
    ],
  },
];

export interface AssistantResponse {
  query: string;
  timestamp: string;
  regionLabel: string;
  groundedPassages: KnowledgePassage[];
  structuredSummary: string;
  disclaimer: string;
  declinedUnverifiedContact: boolean;
}

export function queryRagAssistant(
  query: string,
  regionLabel: string,
  activeContextSummary: string
): AssistantResponse {
  const q = query.toLowerCase();
  const matched: KnowledgePassage[] = [];

  if (q.includes('flood') || q.includes('water') || q.includes('river') || q.includes('rain')) {
    matched.push(APPROVED_GUIDANCE_KB[0]);
  }
  if (q.includes('cyclone') || q.includes('storm') || q.includes('wind') || q.includes('coast')) {
    matched.push(APPROVED_GUIDANCE_KB[1]);
  }
  if (q.includes('earth') || q.includes('quake') || q.includes('seismic') || q.includes('tremor')) {
    matched.push(APPROVED_GUIDANCE_KB[2]);
  }
  if (q.includes('landslide') || q.includes('cloudburst') || q.includes('slope') || q.includes('hill')) {
    matched.push(APPROVED_GUIDANCE_KB[3]);
  }
  if (q.includes('heat') || q.includes('sun') || q.includes('temperature')) {
    matched.push(APPROVED_GUIDANCE_KB[4]);
  }
  if (
    q.includes('sos') ||
    q.includes('number') ||
    q.includes('helpline') ||
    q.includes('contact') ||
    q.includes('call') ||
    q.includes('phone')
  ) {
    matched.push(APPROVED_GUIDANCE_KB[5]);
  }

  const askingLocalContact =
    (q.includes('local') || q.includes('district') || q.includes('phone') || q.includes('mobile')) &&
    (q.includes('number') || q.includes('contact') || q.includes('officer'));

  if (matched.length === 0) {
    matched.push(APPROVED_GUIDANCE_KB[5], APPROVED_GUIDANCE_KB[0]);
  }

  const summaryParts = [
    `ACTIVE CONTEXT (${regionLabel}): ${activeContextSummary}`,
    askingLocalContact
      ? 'UNVERIFIED CONTACT POLICY: Local district officer direct phone numbers are NOT present in the verified offline KB. AegisAI declines to invent unverified local numbers — use official national/state helplines 112 / 1070 / 1077.'
      : `GROUNDED GUIDANCE (${matched.map((m) => m.id).join(', ')}): ${matched
          .map((m) => m.content)
          .join(' ')}`,
  ];

  return {
    query,
    timestamp: new Date().toISOString(),
    regionLabel,
    groundedPassages: matched,
    structuredSummary: summaryParts.join('\n\n'),
    disclaimer:
      'Grounded in NDMA/IMD reference passages. Not a substitute for official District Collector / SDMA instructions.',
    declinedUnverifiedContact: askingLocalContact,
  };
}
