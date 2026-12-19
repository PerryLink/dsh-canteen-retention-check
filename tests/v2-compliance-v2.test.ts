import { describe, it, expect } from 'vitest';
import { runCanteenRetentionCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-canteen-retention-check v2 compliance', () => {
  it('blocks sample under 125g or 48h retention', () => {
    const res = runCanteenRetentionCheckV2(
      { docId: 'SM-1', text: 'Lunch sample', fields: { sampleGrams: 100, retentionHours: 48 } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.passedDeterministicGate).toBe(false);
    expect(res.deterministicFindings[0]?.ruleId).toBe('FOOD-SAMPLE-48H-01');
  });
});
