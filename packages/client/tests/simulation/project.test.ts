import {
  DEFAULT_PROJECT,
  PROJECT_CHANNELS,
  PROJECT_FOCUSES,
  PROJECT_THEMES,
  PROJECT_TYPES,
  TASK_TYPES,
  projectSeed,
  type GameState,
  type Project,
} from '@oss/shared';
import { describe, expect, it } from 'vitest';
import {
  PROJECT_THEME_TITLES,
  PROJECT_TYPE_TITLES,
  PROJECT_VARIANT_TITLES,
} from '../../src/simulation/data/projectTasks';
import { arpuMonthly, hostingCost, monthlyExpenses } from '../../src/simulation/economy';
import { createBot, playWithBot } from '../../src/simulation/bots';
import { createTask } from '../../src/simulation/tasks';
import { replay } from '../../src/simulation/replay';
import { Simulation } from '../../src/simulation/simulation';
import { CardLibrary } from '../../src/events/library';
import { makeContext, newSimulation } from './fixtures';

const BASE = '2026-12-02.test';

/** Projet de référence, avec seulement les choix donnés. */
const p = (choices: Partial<Project>): Project => ({ ...DEFAULT_PROJECT, ...choices });

function backlog(state: GameState, count: number) {
  const ctx = makeContext(state);
  return Array.from({ length: count }, () => {
    const id = createTask(state, ctx.rng);
    const task = state.components.task[id];
    if (!task) throw new Error('tâche absente');
    return task;
  });
}

describe('Projet : effets en jeu', () => {
  it('a des titres de tâches pour chaque produit, thème et type de tâche', () => {
    for (const type of TASK_TYPES) {
      for (const product of PROJECT_TYPES)
        expect(PROJECT_TYPE_TITLES[product][type].length).toBeGreaterThanOrEqual(3);
      for (const theme of PROJECT_THEMES)
        expect(PROJECT_THEME_TITLES[theme][type].length).toBeGreaterThanOrEqual(1);
    }
  });

  it('a des titres pour chaque choix propre au produit, dans les deux langues', () => {
    for (const product of PROJECT_TYPES)
      for (const variant of [...PROJECT_FOCUSES[product], ...PROJECT_CHANNELS[product]]) {
        const titles = Object.values(PROJECT_VARIANT_TITLES[product][variant.id] ?? {}).flat();
        expect(titles.length, `${product}.${variant.id}`).toBeGreaterThanOrEqual(1);
        for (const [fr, en] of titles) expect(fr && en).toBeTruthy();
      }
  });

  it('met dans le Kanban les tâches du genre et de la plateforme choisis', () => {
    const project = p({ type: 'game', focus: 'rpg', channel: 'console', theme: 'sport' });
    const tasks = backlog(newSimulation(projectSeed(project, BASE)).state, 80);
    const own = (id: string) =>
      new Set(
        Object.values(PROJECT_VARIANT_TITLES.game[id] ?? {})
          .flat()
          .map((title) => title[0]),
      );
    const rpg = own('rpg');
    const consoleTitles = own('console');
    expect(tasks.some((task) => rpg.has(task.title.fr) || consoleTitles.has(task.title.fr))).toBe(
      true,
    );
    // Un jeu d'action sur PC n'a pas les quêtes du jeu de rôle.
    const action = backlog(
      newSimulation(projectSeed(p({ type: 'game', focus: 'action', channel: 'pc' }), BASE)).state,
      80,
    );
    expect(action.filter((task) => rpg.has(task.title.fr))).toHaveLength(0);
  });

  it('met des tâches du produit et du thème dans le Kanban', () => {
    const project = p({ type: 'game', theme: 'sport' });
    const state = newSimulation(projectSeed(project, BASE)).state;
    const own = new Set(
      TASK_TYPES.flatMap((type) => [
        ...PROJECT_TYPE_TITLES.game[type],
        ...PROJECT_THEME_TITLES.sport[type],
      ]).map((title) => title[0]),
    );
    const tasks = backlog(state, 40);
    const themed = tasks.filter((task) => own.has(task.title.fr)).length;
    expect(themed).toBeGreaterThan(8);
    // Sans projet, aucune de ces tâches.
    const plain = backlog(newSimulation(BASE).state, 40);
    expect(plain.filter((task) => own.has(task.title.fr))).toHaveLength(0);
  });

  it('change le mélange des tâches selon le produit (IA : beaucoup d’infra)', () => {
    const count = (project: Project) =>
      backlog(newSimulation(projectSeed(project, BASE)).state, 200).filter(
        (task) => task.type === 'INFRA',
      ).length;
    expect(count(p({ type: 'ai', theme: 'health' }))).toBeGreaterThan(
      2 * count(p({ type: 'web', theme: 'health' })),
    );
  });

  it('change le revenu par utilisateur et l’hébergement', () => {
    const plain = newSimulation(BASE).state;
    const saas = newSimulation(projectSeed(p({ type: 'saas', theme: 'finance' }), BASE)).state;
    const ai = newSimulation(projectSeed(p({ type: 'ai', theme: 'finance' }), BASE)).state;
    for (const state of [plain, saas, ai]) state.gauges.users = 10_000;
    expect(arpuMonthly(saas)).toBeGreaterThan(arpuMonthly(plain));
    expect(hostingCost(ai)).toBeGreaterThan(hostingCost(plain) * 1.3);
  });

  it('donne une partie différente selon le projet, et se rejoue à l’identique', () => {
    const play = (seed: string) => {
      const cards = new CardLibrary([]);
      const simulation = Simulation.create({ seed, mode: 'NORMAL' }, cards);
      playWithBot(simulation, createBot('balanced', seed), cards);
      return { simulation, cards, seed };
    };
    const app = play(projectSeed(p({ type: 'app', theme: 'social' }), BASE));
    const saas = play(projectSeed(p({ type: 'saas', theme: 'health' }), BASE));
    expect(app.simulation.state.result).not.toEqual(saas.simulation.state.result);
    const again = replay({
      seed: app.seed,
      mode: 'NORMAL',
      commands: app.simulation.commands,
      cards: app.cards,
    });
    expect(again.state.result).toEqual(app.simulation.state.result);
  }, 120_000);

  it('embauche le premier dev choisi, et le modèle économique de départ', () => {
    for (const firstHire of ['DESIGNER', 'PRODUCT_OWNER', 'AI_AGENT'] as const) {
      const state = newSimulation(
        projectSeed(p({ firstHire, pricing: 'SUBSCRIPTION' }), BASE),
      ).state;
      const roles = Object.values(state.components.identity).map((identity) => identity.role);
      expect(roles).toEqual([firstHire]);
      expect(state.pricing.model).toBe('SUBSCRIPTION');
    }
  });

  it('applique la stratégie et les choix techniques', () => {
    const balanced = newSimulation(projectSeed(p({}), BASE)).state;
    const growth = newSimulation(projectSeed(p({ strategy: 'growth' }), BASE)).state;
    const profit = newSimulation(projectSeed(p({ strategy: 'profit' }), BASE)).state;
    expect(monthlyExpenses(growth)).toBeGreaterThan(monthlyExpenses(balanced));
    expect(monthlyExpenses(profit)).toBeLessThan(monthlyExpenses(balanced));
    const infra = (project: Project) =>
      backlog(newSimulation(projectSeed(project, BASE)).state, 200).filter(
        (task) => task.type === 'BUGFIX' || task.type === 'INFRA',
      ).length;
    expect(infra(p({ stack: 'bleeding' }))).toBeGreaterThan(infra(p({ stack: 'modern' })));
  });

  it('garde le nom choisi pour la startup, sans changer la partie', () => {
    const seed = projectSeed(p({}), BASE);
    const named = Simulation.create(
      { seed, mode: 'NORMAL', companyName: '  Les   Licornes  ' },
      new CardLibrary([]),
    ).state;
    const plain = Simulation.create({ seed, mode: 'NORMAL' }, new CardLibrary([])).state;
    expect(named.companyName).toBe('Les Licornes');
    expect(plain.companyName).toBeNull();
    expect({ ...named, companyName: null }).toEqual(plain);
  });
});
