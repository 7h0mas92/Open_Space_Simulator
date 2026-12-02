import { z } from 'zod';
import type { GameMode } from '../game.js';
import type { TaskType } from './components.js';

/**
 * Projet de la startup, choisi au début d'une partie : le type de produit (application mobile,
 * jeu vidéo, site web…) et son thème (santé, finance…).
 *
 * Le choix est écrit dans la graine (`project:<type>-<thème>:<graine>`), comme la légende du
 * mode Carrière : le serveur le retrouve en rejouant la partie, sans changer l'API ni la base.
 *
 * Effets en jeu, tous sans tirage (multiplicateurs ou ajouts fixes) :
 * - la croissance, les départs et le revenu par utilisateur ;
 * - les contrats des clients B2B et la facture d'hébergement ;
 * - un peu de hype chaque jour pour les produits qui font parler d'eux ;
 * - les titres des tâches du Kanban (titres propres au produit et au thème).
 *
 * Sans projet (anciennes parties, Daily, Carrière, Histoire), le profil neutre vaut 1 partout
 * et 0 pour la hype : multiplier par 1 ou ajouter 0 ne change aucun nombre, donc ces parties
 * jouent exactement comme avant (replays, Daily et scores inchangés).
 */

export const PROJECT_TYPES = ['app', 'game', 'web', 'saas', 'ai'] as const;
export const ProjectTypeSchema = z.enum(PROJECT_TYPES);
export type ProjectType = z.infer<typeof ProjectTypeSchema>;

export const PROJECT_THEMES = [
  'health',
  'finance',
  'education',
  'food',
  'travel',
  'green',
  'social',
  'sport',
] as const;
export const ProjectThemeSchema = z.enum(PROJECT_THEMES);
export type ProjectTheme = z.infer<typeof ProjectThemeSchema>;

export interface Project {
  type: ProjectType;
  theme: ProjectTheme;
}

/** Leviers de la simulation touchés par le projet (1 = sans effet, 0 pour la hype). */
export interface ProjectProfile {
  /** Multiplicateur de la croissance organique des utilisateurs. */
  growth: number;
  /** Multiplicateur des départs d'utilisateurs (churn). */
  churn: number;
  /** Multiplicateur du revenu mensuel par utilisateur. */
  arpu: number;
  /** Multiplicateur des forfaits mensuels des clients B2B. */
  b2b: number;
  /** Multiplicateur de la facture d'hébergement. */
  hosting: number;
  /** Hype gagnée chaque jour (s'ajoute à la dérive naturelle). */
  hypePerDay: number;
}

export const NEUTRAL_PROJECT_PROFILE: Readonly<ProjectProfile> = {
  growth: 1,
  churn: 1,
  arpu: 1,
  b2b: 1,
  hosting: 1,
  hypePerDay: 0,
};

type ProfileDelta = Partial<ProjectProfile>;

/**
 * Chaque type de produit a ses forces et ses faiblesses. Un écart de 10 à 30 % : assez pour
 * changer la façon de jouer, pas assez pour qu'un choix gagne à tous les coups.
 */
export const PROJECT_TYPE_EFFECTS: Record<ProjectType, ProfileDelta> = {
  /** Application mobile : beaucoup de téléchargements, mais on la désinstalle vite. */
  app: { growth: 1.15, churn: 1.1, arpu: 0.9, b2b: 0.9 },
  /** Jeu vidéo : la hype monte toute seule, les joueurs zappent, peu de clients B2B. */
  game: { growth: 1.1, churn: 1.2, arpu: 0.85, b2b: 0.6, hosting: 1.1, hypePerDay: 0.06 },
  /** Site web : le plus sage, hébergement moins cher et clients fidèles. */
  web: { churn: 0.95, hosting: 0.85 },
  /** Logiciel SaaS B2B : croissance lente, mais les entreprises paient bien et restent. */
  saas: { growth: 0.85, churn: 0.85, arpu: 1.15, b2b: 1.3 },
  /** Intelligence artificielle : tout le monde en parle, mais les serveurs coûtent une fortune. */
  ai: { growth: 1.05, arpu: 1.1, b2b: 1.1, hosting: 1.4, hypePerDay: 0.08 },
};

/** Le thème nuance un peu le type (moins de 15 %). */
export const PROJECT_THEME_EFFECTS: Record<ProjectTheme, ProfileDelta> = {
  /** Santé : on y vient doucement, on y reste. */
  health: { growth: 0.95, churn: 0.9 },
  /** Finance : on paie plus cher, la sécurité coûte en hébergement. */
  finance: { arpu: 1.1, hosting: 1.05 },
  /** Éducation : beaucoup d'élèves, petits budgets. */
  education: { growth: 1.1, arpu: 0.9 },
  /** Food : ça se partage vite, ça se quitte vite. */
  food: { growth: 1.05, churn: 1.05 },
  /** Voyage : un peu de rêve chaque jour, mais des clients saisonniers. */
  travel: { churn: 1.05, hypePerDay: 0.02 },
  /** Écologie : bonne presse, clients moins prêts à payer. */
  green: { arpu: 0.95, hypePerDay: 0.03 },
  /** Réseau social : viral, mais difficile à monétiser. */
  social: { growth: 1.15, arpu: 0.85 },
  /** Sport : une communauté fidèle. */
  sport: { growth: 1.05, churn: 0.95 },
};

/** Modes où l'on choisit son projet (le Daily, la Carrière et l'Histoire ont le leur). */
export const PROJECT_MODES: readonly GameMode[] = [
  'EASY',
  'NORMAL',
  'HARDCORE',
  'INTERNS_ONLY',
  'SHIP_IN_3',
  'ENDLESS',
];

export const DEFAULT_PROJECT: Readonly<Project> = { type: 'app', theme: 'health' };

const PROJECT_SEED = /^project:([a-z]+)-([a-z]+):/;

/** Graine d'une partie avec un projet : le projet, puis la graine habituelle. */
export function projectSeed(project: Project, base: string): string {
  return `project:${project.type}-${project.theme}:${base}`;
}

/** Projet écrit dans la graine, ou null (graine sans projet, ou projet inconnu). */
export function projectOfSeed(seed: string): Project | null {
  const match = PROJECT_SEED.exec(seed);
  if (!match) return null;
  const type = ProjectTypeSchema.safeParse(match[1]);
  const theme = ProjectThemeSchema.safeParse(match[2]);
  return type.success && theme.success ? { type: type.data, theme: theme.data } : null;
}

/** Leviers d'un projet : ceux du type multipliés par ceux du thème (hype additionnée). */
export function projectProfile(project: Project | null): ProjectProfile {
  if (!project) return NEUTRAL_PROJECT_PROFILE;
  const type = PROJECT_TYPE_EFFECTS[project.type];
  const theme = PROJECT_THEME_EFFECTS[project.theme];
  const factor = (key: Exclude<keyof ProjectProfile, 'hypePerDay'>) =>
    (type[key] ?? 1) * (theme[key] ?? 1);
  return {
    growth: factor('growth'),
    churn: factor('churn'),
    arpu: factor('arpu'),
    b2b: factor('b2b'),
    hosting: factor('hosting'),
    hypePerDay: (type.hypePerDay ?? 0) + (theme.hypePerDay ?? 0),
  };
}

let cachedSeed: string | null = null;
let cachedProfile: ProjectProfile = NEUTRAL_PROJECT_PROFILE;

/**
 * Leviers du projet écrit dans une graine (profil neutre sans projet). Appelé à chaque pas de
 * la simulation : le dernier résultat est gardé pour ne pas relire la graine à chaque fois.
 */
export function projectProfileOfSeed(seed: string): ProjectProfile {
  if (seed !== cachedSeed) {
    cachedSeed = seed;
    cachedProfile = projectProfile(projectOfSeed(seed));
  }
  return cachedProfile;
}

/**
 * Part de chaque type de tâche de code dans le backlog, selon le produit. Le tirage reste le
 * même appel (`rng.weighted`) avec d'autres poids : aucun tirage de plus ni de moins. Sans
 * projet, ce sont les poids habituels (5 fonctionnalités, 2 refactos, 2 bugs, 1 infra).
 */
export const PROJECT_TASK_WEIGHTS: Record<ProjectType, Record<TaskType, number>> = {
  /** Mobile : des écrans à n'en plus finir, et des bugs sur chaque modèle de téléphone. */
  app: { FEATURE: 5, REFACTO: 1, BUGFIX: 3, INFRA: 1 },
  /** Jeu vidéo : du contenu et beaucoup de bugs (les joueurs trouvent tout). */
  game: { FEATURE: 5, REFACTO: 1, BUGFIX: 4, INFRA: 1 },
  /** Site web : surtout des pages et des fonctionnalités. */
  web: { FEATURE: 6, REFACTO: 2, BUGFIX: 1, INFRA: 1 },
  /** SaaS : des fonctionnalités pour les clients et du solide derrière. */
  saas: { FEATURE: 5, REFACTO: 2, BUGFIX: 1, INFRA: 2 },
  /** IA : des GPU, des pipelines, de l'infra partout. */
  ai: { FEATURE: 4, REFACTO: 1, BUGFIX: 1, INFRA: 4 },
};
