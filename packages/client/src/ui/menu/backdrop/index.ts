import { codeScene } from './code';
import { dashboardScene } from './dashboard';
import { kanbanScene } from './kanban';
import { skylineScene } from './skyline';
import type { BackdropFactory, Random } from './types';

/** Les quatre fonds animés du menu, validés par Thomas le 2 décembre 2026 (pistes B, E, F, G). */
export const BACKDROPS = {
  skyline: skylineScene,
  dashboard: dashboardScene,
  kanban: kanbanScene,
  code: codeScene,
} as const satisfies Record<string, BackdropFactory>;

export type BackdropId = keyof typeof BACKDROPS;
export const BACKDROP_IDS = Object.keys(BACKDROPS) as BackdropId[];

/** Tire le fond affiché : un nouveau à chaque chargement du menu. */
export function pickBackdrop(random: Random): BackdropId {
  return BACKDROP_IDS[Math.floor(random() * BACKDROP_IDS.length)] ?? 'skyline';
}
