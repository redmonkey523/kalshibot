import { describe, expect, it } from 'vitest';
import ParticleBackground from '../ui/ParticleBackground';
import { computeProbWidth, getCountdownDeadline, EV_MAP } from '../lib/utils';
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { variants } from '../config/variants';

describe('smoke', () => {
  it('clamps computeProbWidth to [2, 98]', () => {
    expect(computeProbWidth(-10)).toBe(2);
    expect(computeProbWidth(120)).toBe(98);
    expect(computeProbWidth(0.5)).toBe(50);
  });

  it('maps EV entries for demo chips', () => {
    expect(EV_MAP[10]).toBeDefined();
    expect(EV_MAP[25]).toBeDefined();
    expect(EV_MAP[50]).toBeDefined();
  });

  it('countdown deadline is in the future if enabled', () => {
    if (variants.countdownEnabled) {
      const now = Date.now();
      const deadline = getCountdownDeadline(now);
      expect(deadline).toBeGreaterThan(now);
    }
  });

  it('ParticleBackground returns an element', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    let root: ReturnType<typeof createRoot> | undefined;
    act(() => {
      root = createRoot(container);
      root.render(createElement(ParticleBackground));
    });
    expect(container.firstChild).toBeTruthy();
    root?.unmount();
    container.remove();
  });
});
