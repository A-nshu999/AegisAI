import { describe, expect, it } from 'vitest';
import { DISASTER_CATEGORY_LIST, DISASTER_STYLES } from '@/config/disasterStyles';
import { ALL_INDIA_REGION, getStates, getUnionTerritories, INDIAN_REGIONS } from '@/config/regions';
import { ROUTE_STYLES } from '@/config/routeStyles';
import { runFunctionalTestSuite } from '@/services/functionalTests';
import { validateAndNormalizeIncident, validateCoordinates } from '@/services/preprocessing';
import { queryRagAssistant } from '@/services/ragKnowledgeBase';

describe('AegisAI India-Wide Configuration', () => {
  it('covers all 28 States and 8 Union Territories with All India default', () => {
    expect(ALL_INDIA_REGION.id).toBe('all-india');
    expect(ALL_INDIA_REGION.code).toBe('IND');
    expect(getStates()).toHaveLength(28);
    expect(getUnionTerritories()).toHaveLength(8);
    expect(INDIAN_REGIONS).toHaveLength(36);
  });

  it('defines all 12 disaster categories with exact spec colours', () => {
    expect(DISASTER_CATEGORY_LIST).toHaveLength(12);
    expect(DISASTER_STYLES.earthquake.color).toBe('#C084FC');
    expect(DISASTER_STYLES.flood.color).toBe('#168BFF');
    expect(DISASTER_STYLES.cyclone.color).toBe('#EC4899');
    expect(DISASTER_STYLES.wildfire.color).toBe('#FF4D24');
  });

  it('defines distinct colours and line styles for all 4 evacuation/rescue routes', () => {
    expect(ROUTE_STYLES.citizen_primary.color).toBe('#22C55E');
    expect(ROUTE_STYLES.citizen_primary.casingColor).toBe('#F8FBFF');
    expect(ROUTE_STYLES.citizen_alternate.color).toBe('#86EFAC');
    expect(ROUTE_STYLES.citizen_alternate.dashArray).toBeTruthy();
    expect(ROUTE_STYLES.rescue_primary.color).toBe('#3B82F6');
    expect(ROUTE_STYLES.rescue_alternate.color).toBe('#A78BFA');
    expect(ROUTE_STYLES.rescue_alternate.dashArray).toBeTruthy();
  });
});

describe('Preprocessing, Validation & Report Functional Tests (TC-01..TC-12)', () => {
  it('rejects null-island and out-of-range coordinates', () => {
    expect(validateCoordinates(0, 0).valid).toBe(false);
    expect(validateCoordinates(92, 77).valid).toBe(false);
    expect(validateCoordinates(28.6139, 77.209).withinIndia).toBe(true);
  });

  it('rejects missing mandatory fields and normalizes valid Indian reports', () => {
    const bad = validateAndNormalizeIncident({ title: '', category: 'flood', lat: 20, lon: 78, source: '' });
    expect(bad.ok).toBe(false);
    expect(bad.errors.length).toBeGreaterThanOrEqual(2);

    const good = validateAndNormalizeIncident({
      title: 'Kochi Tidal Flooding Near Harbour',
      category: 'flood',
      severity: 'HIGH',
      lat: 9.9816,
      lon: 76.2999,
      source: 'Unit Test',
    });
    expect(good.ok).toBe(true);
    expect(good.data?.regionCode).toBe('KL');
  });

  it('passes all 12 functional test cases (TC-01 to TC-12) offline mode', async () => {
    const results = await runFunctionalTestSuite({ liveNetwork: false });
    expect(results).toHaveLength(12);
    for (const r of results) {
      expect(r.status).toBe('PASS');
    }
  });

  it('RAG Assistant refuses to fabricate local district officer phone numbers', () => {
    const res = queryRagAssistant(
      'Give me the local district officer phone number for Chamoli',
      'Uttarakhand (UK)',
      '1 event active'
    );
    expect(res.declinedUnverifiedContact).toBe(true);
    expect(res.structuredSummary).toContain('112');
  });
});
