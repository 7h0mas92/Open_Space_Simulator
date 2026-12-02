import { describe, expect, it } from 'vitest';
import { codeScene, planCode } from '../../../src/ui/menu/backdrop/code';
import { countdownMonths, dashboardScene } from '../../../src/ui/menu/backdrop/dashboard';
import { BACKDROP_IDS, BACKDROPS, pickBackdrop } from '../../../src/ui/menu/backdrop/index';
import { kanbanScene, STEP_MS, ticketColumn } from '../../../src/ui/menu/backdrop/kanban';
import { nightShare, planSkyline, skylineScene } from '../../../src/ui/menu/backdrop/skyline';
import {
  seededRandom,
  withAlpha,
  type BackdropPalette,
  type BackdropTexts,
} from '../../../src/ui/menu/backdrop/types';

const palette: BackdropPalette = {
  bg: '#1b1f2e',
  accent: '#f5b942',
  info: '#6cc4ff',
  danger: '#ff8a80',
  good: '#7ddc98',
  text: '#f4f1ea',
};
const texts: BackdropTexts = {
  news: ['A', 'B'],
  columns: ['1', '2', '3', '4'],
  commits: ['fix', 'feat'],
  months: (count) => `${count} mois`,
  ciPassed: 'ok',
  ciFailed: 'ko',
};

/** Faux contexte 2D (jsdom n'en a pas) : accepte tout appel et compte les dessins. */
function fakeContext() {
  const calls: string[] = [];
  const gradient = { addColorStop: () => undefined };
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(target, key: string) {
      if (key in target) return target[key];
      if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => gradient;
      if (key === 'measureText') return (text: string) => ({ width: text.length * 7 });
      return (...args: unknown[]) => {
        calls.push(key);
        return args.length;
      };
    },
    set(target, key: string, value) {
      target[key] = value;
      return true;
    },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

describe('Fond animé du menu', () => {
  it('tire chacune des quatre scènes selon le hasard', () => {
    expect(BACKDROP_IDS).toEqual(['skyline', 'dashboard', 'kanban', 'code']);
    expect(pickBackdrop(() => 0)).toBe('skyline');
    expect(pickBackdrop(() => 0.3)).toBe('dashboard');
    expect(pickBackdrop(() => 0.6)).toBe('kanban');
    expect(pickBackdrop(() => 0.99)).toBe('code');
  });

  it('dessine chaque scène, animée ou figée, sans erreur', () => {
    for (const id of BACKDROP_IDS) {
      const scene = BACKDROPS[id](seededRandom(42), palette, texts);
      for (const frame of [
        { width: 1440, height: 900, pixelRatio: 1, time: 12_345, animate: true },
        { width: 375, height: 812, pixelRatio: 2, time: 0, animate: false },
      ]) {
        const { ctx, calls } = fakeContext();
        scene.draw(ctx, frame);
        expect(calls.length, id).toBeGreaterThan(10);
      }
    }
  });

  it('une image figée ne dépend pas du temps (« Réduire les animations »)', () => {
    for (const factory of [skylineScene, dashboardScene, kanbanScene, codeScene]) {
      const record = (time: number) => {
        const scene = factory(seededRandom(7), palette, texts);
        const { ctx, calls } = fakeContext();
        scene.draw(ctx, { width: 800, height: 600, pixelRatio: 1, time, animate: false });
        return calls.join();
      };
      expect(record(0)).toBe(record(99_999));
    }
  });

  it('la ville couvre toute la largeur et reste la même pour une même graine', () => {
    const buildings = planSkyline(seededRandom(3));
    expect(buildings[0]?.x).toBeLessThanOrEqual(0);
    const last = buildings.at(-1);
    expect((last?.x ?? 0) + (last?.width ?? 0)).toBeGreaterThan(1);
    expect(planSkyline(seededRandom(3))).toEqual(buildings);
    expect(nightShare(0, false)).toBe(1);
    expect(nightShare(0, true)).toBe(0);
    expect(nightShare(30_000, true)).toBeCloseTo(1);
  });

  it('le compte à rebours va de 18 à 1 mois puis recommence', () => {
    expect(countdownMonths(0, true)).toBe(18);
    expect(countdownMonths(1500 * 17, true)).toBe(1);
    expect(countdownMonths(1500 * 18, true)).toBe(18);
    expect(countdownMonths(1500 * 5, false)).toBe(18);
  });

  it('un ticket reste dans sa colonne puis glisse vers la suivante', () => {
    const ticket = { column: 1, phase: 0, row: 0.5, bug: false };
    expect(ticketColumn(ticket, 0, true)).toBe(1);
    expect(ticketColumn(ticket, STEP_MS * 0.5, true)).toBe(1);
    expect(ticketColumn(ticket, STEP_MS * 0.9, true)).toBeCloseTo(1.7);
    expect(ticketColumn(ticket, STEP_MS * 3, true)).toBe(0);
    expect(ticketColumn(ticket, STEP_MS * 0.9, false)).toBe(1);
  });

  it('prépare des lignes de code et des couleurs translucides', () => {
    const lines = planCode(seededRandom(1), 10);
    expect(lines).toHaveLength(10);
    for (const line of lines) expect(line.tokens.length).toBeGreaterThan(0);
    expect(withAlpha('#f5b942', 0.5)).toBe('rgba(245, 185, 66, 0.5)');
    expect(withAlpha('var(--x)', 0.5)).toBe('var(--x)');
  });
});
