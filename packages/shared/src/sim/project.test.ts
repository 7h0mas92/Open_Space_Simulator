import { describe, expect, it } from 'vitest';
import { calendarStartDays } from './calendar.js';
import { careerLegendOfSeed, careerSeed } from './career.js';
import { PRICING_MODELS } from './pricing.js';
import {
  DEFAULT_PROJECT,
  NEUTRAL_PROJECT_PROFILE,
  PROJECT_AUDIENCES,
  PROJECT_CHANNELS,
  PROJECT_FOCUSES,
  PROJECT_RECOMMENDED,
  PROJECT_FIRST_HIRES,
  PROJECT_STACKS,
  PROJECT_STRATEGIES,
  PROJECT_TASK_WEIGHTS,
  PROJECT_THEMES,
  PROJECT_TYPES,
  defaultVariants,
  projectOfSeed,
  projectProfile,
  projectProfileOfSeed,
  projectSeed,
  projectTaskWeights,
} from './project.js';

describe('Projet choisi en début de partie', () => {
  it('écrit le projet dans la graine et le relit', () => {
    for (const type of PROJECT_TYPES)
      for (const theme of PROJECT_THEMES)
        expect(
          projectOfSeed(
            projectSeed({ ...DEFAULT_PROJECT, ...defaultVariants(type), type, theme }, 'x'),
          ),
        ).toEqual({ ...DEFAULT_PROJECT, ...defaultVariants(type), type, theme });
    for (const type of PROJECT_TYPES)
      for (const focus of PROJECT_FOCUSES[type])
        for (const channel of PROJECT_CHANNELS[type]) {
          const project = { ...DEFAULT_PROJECT, type, focus: focus.id, channel: channel.id };
          expect(projectOfSeed(projectSeed(project, 'x'))).toEqual(project);
        }
    const all = [
      ...PROJECT_AUDIENCES.map((audience) => ({ ...DEFAULT_PROJECT, audience })),
      ...PRICING_MODELS.map((pricing) => ({ ...DEFAULT_PROJECT, pricing })),
      ...PROJECT_STRATEGIES.map((strategy) => ({ ...DEFAULT_PROJECT, strategy })),
      ...PROJECT_STACKS.map((stack) => ({ ...DEFAULT_PROJECT, stack })),
      ...PROJECT_FIRST_HIRES.map((firstHire) => ({ ...DEFAULT_PROJECT, firstHire })),
    ];
    for (const project of all) expect(projectOfSeed(projectSeed(project, 'x'))).toEqual(project);
  });

  it('relit l’ancien format (produit et thème seuls) avec les choix de référence', () => {
    expect(projectOfSeed('project:game-sport:2026-12-02.abc')).toEqual({
      ...DEFAULT_PROJECT,
      focus: 'action',
      channel: 'pc',
      type: 'game',
      theme: 'sport',
    });
    // Format de l'assistant en 8 étapes (5 lettres, sans les deux chiffres du produit).
    expect(projectOfSeed('project:ai-food-bfqp5:2026-12-02.abc')).toEqual({
      ...DEFAULT_PROJECT,
      type: 'ai',
      theme: 'food',
      focus: 'assistant',
      channel: 'labApi',
      audience: 'business',
      strategy: 'quality',
      stack: 'proven',
      firstHire: 'DESIGNER',
    });
  });

  it('ignore les graines sans projet ou avec un projet inconnu', () => {
    expect(projectOfSeed('2026-12-02.abc')).toBeNull();
    expect(projectOfSeed('project:robot-health:2026-12-02.abc')).toBeNull();
    expect(projectOfSeed('project:app-food-zzzzz:2026-12-02.abc')).toBeNull();
    // Index d'un choix propre au produit hors de la liste (le SaaS n'a que 4 cibles).
    expect(projectOfSeed('project:saas-food-pfbm090:2026-12-02.abc')).toBeNull();
    expect(projectOfSeed(careerSeed('pepin', '2026-12-02.abc'))).toBeNull();
    expect(careerLegendOfSeed(projectSeed(DEFAULT_PROJECT, 'x'))).toBeNull();
  });

  it('garde la date de la graine pour le calendrier', () => {
    const base = '2026-10-31.abc';
    expect(calendarStartDays(projectSeed(DEFAULT_PROJECT, base))).toBe(calendarStartDays(base));
  });

  it('tient dans la longueur de graine acceptée par le serveur (64)', () => {
    const longest = projectSeed(
      {
        ...DEFAULT_PROJECT,
        type: 'saas',
        focus: 'freelancers',
        channel: 'openSource',
        theme: 'education',
      },
      '2026-12-02.zzzzzz',
    );
    expect(longest.length).toBeLessThanOrEqual(64);
  });

  it('donne à chaque produit ses propres choix, la référence en premier', () => {
    for (const type of PROJECT_TYPES) {
      for (const list of [PROJECT_FOCUSES[type], PROJECT_CHANNELS[type]]) {
        expect(list.length).toBeGreaterThanOrEqual(4);
        expect(list.length).toBeLessThanOrEqual(10);
        expect(list[0]?.effects).toEqual({});
        expect(new Set(list.map((variant) => variant.id)).size).toBe(list.length);
      }
      const advice = PROJECT_RECOMMENDED[type];
      expect(PROJECT_AUDIENCES).toContain(advice.audience);
      expect(PRICING_MODELS).toContain(advice.pricing);
    }
    // Le genre d'un jeu et sa plateforme changent la partie.
    const game = { ...DEFAULT_PROJECT, type: 'game' as const, focus: 'online', channel: 'console' };
    const profile = projectProfile(game);
    const base = projectProfile({ ...game, ...defaultVariants('game') });
    expect(profile.hosting).toBeCloseTo(base.hosting * 1.3);
    expect(profile.arpu).toBeCloseTo(base.arpu * 1.2);
    expect(projectTaskWeights(game).INFRA).toBe(PROJECT_TASK_WEIGHTS.game.INFRA + 2);
    expect(projectTaskWeights(game).BUGFIX).toBe(PROJECT_TASK_WEIGHTS.game.BUGFIX + 1);
  });

  it('laisse les parties sans projet au profil neutre (1 partout, 0 de hype)', () => {
    expect(projectProfile(null)).toEqual({
      growth: 1,
      churn: 1,
      arpu: 1,
      b2b: 1,
      hosting: 1,
      expenses: 1,
      debt: 1,
      hypePerDay: 0,
      stabilityPerDay: 0,
    });
    expect(projectProfileOfSeed('2026-12-02.abc')).toBe(NEUTRAL_PROJECT_PROFILE);
  });

  it('combine le type et le thème', () => {
    const profile = projectProfile({ ...DEFAULT_PROJECT, type: 'saas', theme: 'finance' });
    expect(profile.arpu).toBeCloseTo(1.15 * 1.1);
    expect(profile.b2b).toBeCloseTo(1.3);
    expect(profile.hosting).toBeCloseTo(1.05);
    expect(
      projectProfile({ ...DEFAULT_PROJECT, type: 'ai', theme: 'green' }).hypePerDay,
    ).toBeCloseTo(0.11);
    const quality = projectProfile({ ...DEFAULT_PROJECT, strategy: 'quality', stack: 'proven' });
    expect(quality.debt).toBeCloseTo(0.75 * 0.85);
    expect(quality.stabilityPerDay).toBeCloseTo(0.13);
  });

  it('donne à chaque produit un caractère différent, sans écart démesuré', () => {
    const profiles = PROJECT_TYPES.map((type) =>
      projectProfile({ ...DEFAULT_PROJECT, type, theme: 'sport' }),
    );
    const keys = new Set(profiles.map((profile) => JSON.stringify(profile)));
    expect(keys.size).toBe(PROJECT_TYPES.length);
    for (const type of PROJECT_TYPES)
      for (const theme of PROJECT_THEMES) {
        const profile = projectProfile({ ...DEFAULT_PROJECT, type, theme });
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
