import { describe, expect, it, beforeEach } from 'vitest';
import { computeProbWidth, formatCountdown } from '../lib/utils';
import { track, resetForTest, ready, getQueueSnapshot, onDispatch } from '../lib/analytics';

describe('computeProbWidth', () => {
  it('normalizes decimal probabilities', () => {
    expect(computeProbWidth(0.5)).toBe(50);
  });

  it('respects bounds', () => {
    expect(computeProbWidth(0)).toBe(2);
    expect(computeProbWidth(1.5)).toBe(98);
  });
});

describe('formatCountdown', () => {
  it('returns minutes when under one hour', () => {
    expect(formatCountdown(20 * 60 * 1000)).toBe('20m');
  });

  it('handles expired countdown', () => {
    expect(formatCountdown(-1)).toBe('Offer reviewing');
  });
});

describe('analytics queue', () => {
  beforeEach(() => {
    resetForTest();
  });

  it('stores events before ready and flushes on ready', () => {
    track('view_item');
    expect(getQueueSnapshot()).toHaveLength(1);
    const dispatched: string[] = [];
    onDispatch((entry) => dispatched.push(entry.name));
    ready();
    expect(getQueueSnapshot()).toHaveLength(0);
    expect(dispatched).toContain('view_item');
  });
});
