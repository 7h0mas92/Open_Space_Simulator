import { codeScene } from './code';
import { skylineScene } from './skyline';
import type { BackdropFactory, Random } from './types';

/** Les fonds animés du menu, retenus par Thomas le 2 décembre 2026 : New York et le mur de code. */
export const BACKDROPS = {
  skyline: skylineScene,
  code: codeScene,
} as const satisfies Record<string, BackdropFactory>;

export type BackdropId = keyof typeof BACKDROPS;
export const BACKDROP_IDS = Object.keys(BACKDROPS) as BackdropId[];

/** Tire le fond affiché : un nouveau à chaque chargement du menu. */
export function pickBackdrop(random: Random): BackdropId {
  return BACKDROP_IDS[Math.floor(random() * BACKDROP_IDS.length)] ?? 'skyline';
}
