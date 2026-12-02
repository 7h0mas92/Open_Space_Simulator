import { describe, expect, it } from 'vitest';
import { calendarStartDays } from './calendar.js';
import { careerLegendOfSeed, careerSeed } from './career.js';
import {
  NEUTRAL_PROJECT_PROFILE,
  PROJECT_TASK_WEIGHTS,
  PROJECT_THEMES,
  PROJECT_TYPES,
  projectOfSeed,
  projectProfile,
  projectProfileOfSeed,
  projectSeed,
} from './project.js';

describe('Projet choisi en début de partie', () => {
  it('écrit le projet dans la graine et le relit', () => {
    for (const type of PROJECT_TYPES)
      for (const theme of PROJECT_THEMES)
        expect(projectOfSeed(projectSeed({ type, theme }, '2026-12-02.abc'))).toEqual({
          type,
          theme,
        });
  });

  it('ignore les graines sans projet ou avec un projet inconnu', () => {
    expect(projectOfSeed('2026-12-02.abc')).toBeNull();
    expect(projectOfSeed('project:robot-health:2026-12-02.abc')).toBeNull();
    expect(projectOfSeed(careerSeed('pepin', '2026-12-02.abc'))).toBeNull();
    expect(careerLegendOfSeed(projectSeed({ type: 'app', theme: 'food' }, 'x'))).toBeNull();
  });

  it('garde la date de la graine pour le calendrier', () => {
    const base = '2026-10-31.abc';
    expect(calendarStartDays(projectSeed({ type: 'game', theme: 'sport' }, base))).toBe(
      calendarStartDays(base),
    );
  });

  it('tient dans la longueur de graine acceptée par le serveur (64)', () => {
    const longest = projectSeed({ type: 'saas', theme: 'education' }, '2026-12-02.zzzzzz');
    expect(longest.length).toBeLessThanOrEqual(64);
  });

  it('laisse les parties sans projet au profil neutre (1 partout, 0 de hype)', () => {
    expect(projectProfile(null)).toEqual({
      growth: 1,
      churn: 1,
      arpu: 1,
      b2b: 1,
      hosting: 1,
      hypePerDay: 0,
    });
    expect(projectProfileOfSeed('2026-12-02.abc')).toBe(NEUTRAL_PROJECT_PROFILE);
  });

  it('combine le type et le thème', () => {
    const profile = projectProfile({ type: 'saas', theme: 'finance' });
    expect(profile.arpu).toBeCloseTo(1.15 * 1.1);
    expect(profile.b2b).toBeCloseTo(1.3);
    expect(profile.hosting).toBeCloseTo(1.05);
    expect(projectProfile({ type: 'ai', theme: 'green' }).hypePerDay).toBeCloseTo(0.11);
  });

  it('donne à chaque produit un caractère différent, sans écart démesuré', () => {
    const profiles = PROJECT_TYPES.map((type) => projectProfile({ type, theme: 'sport' }));
    const keys = new Set(profiles.map((profile) => JSON.stringify(profile)));
    expect(keys.size).toBe(PROJECT_TYPES.length);
    for (const type of PROJECT_TYPES)
      for (const theme of PROJECT_THEMES) {
        const profile = projectProfile({ type, theme });
        for (const lever of ['growth', 'churn', 'arpu', 'b2b', 'hosting'] as const) {
          expect(profile[lever]).toBeGreaterThan(0.5);
          expect(profile[lever]).toBeLessThan(1.6);
        }
      }
    // Chaque produit a son propre mélange de tâches.
    const mixes = new Set(PROJECT_TYPES.map((type) => JSON.stringify(PROJECT_TASK_WEIGHTS[type])));
    expect(mixes.size).toBe(PROJECT_TYPES.length);
  });
});
