import {
  PROJECT_THEMES,
  PROJECT_TYPES,
  TASK_TYPES,
  projectSeed,
  type GameState,
  type Project,
} from '@oss/shared';
import { describe, expect, it } from 'vitest';
import { PROJECT_THEME_TITLES, PROJECT_TYPE_TITLES } from '../../src/simulation/data/projectTasks';
import { arpuMonthly, hostingCost } from '../../src/simulation/economy';
import { createBot, playWithBot } from '../../src/simulation/bots';
import { createTask } from '../../src/simulation/tasks';
import { replay } from '../../src/simulation/replay';
import { Simulation } from '../../src/simulation/simulation';
import { CardLibrary } from '../../src/events/library';
import { makeContext, newSimulation } from './fixtures';

const BASE = '2026-12-02.test';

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

  it('met des tâches du produit et du thème dans le Kanban', () => {
    const project: Project = { type: 'game', theme: 'sport' };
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
    expect(count({ type: 'ai', theme: 'health' })).toBeGreaterThan(
      2 * count({ type: 'web', theme: 'health' }),
    );
  });

  it('change le revenu par utilisateur et l’hébergement', () => {
    const plain = newSimulation(BASE).state;
    const saas = newSimulation(projectSeed({ type: 'saas', theme: 'finance' }, BASE)).state;
    const ai = newSimulation(projectSeed({ type: 'ai', theme: 'finance' }, BASE)).state;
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
    const app = play(projectSeed({ type: 'app', theme: 'social' }, BASE));
    const saas = play(projectSeed({ type: 'saas', theme: 'health' }, BASE));
    expect(app.simulation.state.result).not.toEqual(saas.simulation.state.result);
    const again = replay({
      seed: app.seed,
      mode: 'NORMAL',
      commands: app.simulation.commands,
      cards: app.cards,
    });
    expect(again.state.result).toEqual(app.simulation.state.result);
  }, 120_000);
});
