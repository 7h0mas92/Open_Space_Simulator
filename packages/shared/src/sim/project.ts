import { z } from 'zod';
import type { GameMode } from '../game.js';
import type { DevRole, TaskType } from './components.js';
import { PRICING_MODELS, type PricingModel } from './pricing.js';

/**
 * Projet de la startup, créé étape par étape au début d'une partie : le produit (application
 * mobile, jeu vidéo, site web…), deux choix propres à ce produit (genre et plateforme d'un jeu,
 * usage et plateformes d'une app, modèle d'une IA…), son thème (santé, finance…), le public
 * visé, le modèle économique de départ, la stratégie, les choix techniques et le premier dev.
 *
 * Le projet est écrit dans la graine (`project:<type>-<thème>-<5 lettres><2 chiffres>:<graine>`),
 * comme la légende du mode Carrière : le serveur le retrouve en rejouant la partie, sans changer
 * l'API ni la base. Le nom de la startup, lui, n'a aucun effet : il vit dans l'état
 * (`companyName`).
 *
 * Effets en jeu, tous sans tirage de plus (multiplicateurs, ajouts fixes, autres poids) :
 * - croissance, départs, revenu par utilisateur, contrats B2B, hébergement, dépenses ;
 * - dette technique et stabilité au quotidien, hype de fond ;
 * - mélange et titres des tâches du Kanban ;
 * - modèle économique de départ et premier dev du garage.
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

/** Longueur maximale du nom de startup choisi par le joueur. */
export const COMPANY_NAME_MAX = 32;

/** Public visé : le grand public (référence), les entreprises ou une niche de passionnés. */
export const PROJECT_AUDIENCES = ['public', 'business', 'niche'] as const;
export const ProjectAudienceSchema = z.enum(PROJECT_AUDIENCES);
export type ProjectAudience = z.infer<typeof ProjectAudienceSchema>;

/** Stratégie de la direction : croissance à tout prix, équilibre (référence), rentabilité, qualité. */
export const PROJECT_STRATEGIES = ['growth', 'balanced', 'profit', 'quality'] as const;
export const ProjectStrategySchema = z.enum(PROJECT_STRATEGIES);
export type ProjectStrategy = z.infer<typeof ProjectStrategySchema>;

/** Choix techniques : éprouvés, modernes (référence) ou expérimentaux. */
export const PROJECT_STACKS = ['proven', 'modern', 'bleeding'] as const;
export const ProjectStackSchema = z.enum(PROJECT_STACKS);
export type ProjectStack = z.infer<typeof ProjectStackSchema>;

/**
 * Premier dev embauché au garage (le bras droit du fondateur). `random` garde le tirage
 * d'origine entre le Senior Barbu, le 10x Developer et le Rustacé.
 */
export const PROJECT_FIRST_HIRES = [
  'random',
  'SENIOR_BEARD',
  'TEN_X',
  'RUSTACEAN',
  'FULLSTACK',
  'DESIGNER',
  'PRODUCT_OWNER',
  'AI_AGENT',
] as const satisfies readonly ('random' | DevRole)[];
export const ProjectFirstHireSchema = z.enum(PROJECT_FIRST_HIRES);
export type ProjectFirstHire = z.infer<typeof ProjectFirstHireSchema>;

/** Le projet complet, choisi étape par étape avant la partie. */
export interface Project {
  type: ProjectType;
  /** Choix propre au produit (genre d'un jeu, usage d'une app…) : un id de `PROJECT_FOCUSES`. */
  focus: string;
  /** Second choix propre au produit (plateforme, acquisition, modèle…) : un id de `PROJECT_CHANNELS`. */
  channel: string;
  theme: ProjectTheme;
  audience: ProjectAudience;
  /** Modèle économique de départ (modifiable ensuite dans Business, comme d'habitude). */
  pricing: PricingModel;
  strategy: ProjectStrategy;
  stack: ProjectStack;
  firstHire: ProjectFirstHire;
}

/** Leviers de la simulation touchés par le projet (1 = sans effet, 0 pour les ajouts). */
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
  /** Multiplicateur de toutes les dépenses mensuelles (salaires, frais, loyer…). */
  expenses: number;
  /** Multiplicateur de la dette technique qui s'accumule chaque jour. */
  debt: number;
  /** Hype gagnée (ou perdue) chaque jour, en plus de la dérive naturelle. */
  hypePerDay: number;
  /** Stabilité gagnée (ou perdue) chaque jour, en plus de la récupération naturelle. */
  stabilityPerDay: number;
}

export const NEUTRAL_PROJECT_PROFILE: Readonly<ProjectProfile> = {
  growth: 1,
  churn: 1,
  arpu: 1,
  b2b: 1,
  hosting: 1,
  expenses: 1,
  debt: 1,
  hypePerDay: 0,
  stabilityPerDay: 0,
};

/** Leviers additifs (0 = sans effet) ; tous les autres se multiplient (1 = sans effet). */
const ADDITIVE_LEVERS = ['hypePerDay', 'stabilityPerDay'] as const;
type AdditiveLever = (typeof ADDITIVE_LEVERS)[number];
type FactorLever = Exclude<keyof ProjectProfile, AdditiveLever>;
const FACTOR_LEVERS: readonly FactorLever[] = [
  'growth',
  'churn',
  'arpu',
  'b2b',
  'hosting',
  'expenses',
  'debt',
];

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

type TaskShift = Partial<Record<TaskType, number>>;

/** Une option propre à un produit : ses effets et son poids en plus dans le Kanban. */
export interface ProjectVariant {
  id: string;
  effects: ProfileDelta;
  tasks?: TaskShift;
}

/**
 * Premier choix propre au produit : le genre d'un jeu, l'usage d'une app, le type de site, la
 * cible d'un SaaS, le produit d'une IA. La première option de chaque liste est la référence
 * (aucun effet). L'ordre ne doit plus changer : l'index est écrit dans la graine.
 */
export const PROJECT_FOCUSES: Record<ProjectType, readonly ProjectVariant[]> = {
  app: [
    { id: 'utility', effects: {} },
    { id: 'community', effects: { growth: 1.1, churn: 1.05, hosting: 1.1 } },
    { id: 'matching', effects: { growth: 0.9, arpu: 1.15, b2b: 1.1 }, tasks: { FEATURE: 1 } },
    { id: 'habits', effects: { churn: 0.88, arpu: 1.05 } },
    { id: 'camera', effects: { growth: 1.15, hosting: 1.2, hypePerDay: 0.02 } },
  ],
  game: [
    { id: 'action', effects: {} },
    {
      id: 'rpg',
      effects: { growth: 0.9, churn: 0.85, arpu: 1.1, debt: 1.1 },
      tasks: { FEATURE: 1 },
    },
    { id: 'casual', effects: { growth: 1.15, churn: 1.1, arpu: 0.85 } },
    { id: 'cozy', effects: { growth: 0.95, churn: 0.85, hypePerDay: 0.01 } },
    {
      id: 'online',
      effects: { growth: 1.1, hosting: 1.3, stabilityPerDay: -0.04 },
      tasks: { INFRA: 2 },
    },
  ],
  web: [
    { id: 'shop', effects: {} },
    { id: 'media', effects: { growth: 1.15, arpu: 0.85, hypePerDay: 0.01 } },
    { id: 'marketplace', effects: { growth: 0.9, b2b: 1.2 }, tasks: { FEATURE: 1 } },
    { id: 'comparator', effects: { growth: 1.1, churn: 1.1 } },
    { id: 'forum', effects: { churn: 0.9, hosting: 1.1 } },
  ],
  saas: [
    { id: 'smb', effects: {} },
    { id: 'enterprise', effects: { growth: 0.8, churn: 0.85, b2b: 1.4 }, tasks: { REFACTO: 1 } },
    { id: 'developers', effects: { growth: 1.1, hosting: 1.15 }, tasks: { INFRA: 1 } },
    { id: 'freelancers', effects: { growth: 1.15, churn: 1.1, arpu: 0.85 } },
  ],
  ai: [
    { id: 'assistant', effects: {} },
    { id: 'images', effects: { hosting: 1.2, hypePerDay: 0.02 } },
    { id: 'agents', effects: { b2b: 1.2, debt: 1.1, stabilityPerDay: -0.03 } },
    { id: 'copilot', effects: { growth: 0.9, arpu: 1.15 } },
  ],
};

/**
 * Second choix propre au produit : la plateforme d'un jeu ou d'une app, l'acquisition d'un site,
 * la vente d'un SaaS, le modèle d'une IA. Même règle : la première option est la référence.
 */
export const PROJECT_CHANNELS: Record<ProjectType, readonly ProjectVariant[]> = {
  app: [
    { id: 'both', effects: {} },
    { id: 'ios', effects: { growth: 0.9, arpu: 1.15 } },
    { id: 'android', effects: { growth: 1.1, arpu: 0.9 }, tasks: { BUGFIX: 1 } },
    { id: 'cross', effects: { expenses: 0.92, debt: 1.1, stabilityPerDay: -0.03 } },
  ],
  game: [
    { id: 'pc', effects: {} },
    { id: 'console', effects: { growth: 0.9, arpu: 1.2, expenses: 1.05 }, tasks: { BUGFIX: 1 } },
    { id: 'mobile', effects: { growth: 1.2, churn: 1.1, arpu: 0.8 } },
    { id: 'vr', effects: { growth: 0.8, arpu: 1.15, hypePerDay: 0.04 } },
  ],
  web: [
    { id: 'wordOfMouth', effects: {} },
    { id: 'seo', effects: { growth: 0.9, churn: 0.9 } },
    { id: 'social', effects: { churn: 1.1, hypePerDay: 0.02 } },
    { id: 'ads', effects: { growth: 1.2, expenses: 1.08 } },
  ],
  saas: [
    { id: 'selfServe', effects: {} },
    { id: 'sales', effects: { growth: 0.9, b2b: 1.25, expenses: 1.1 } },
    { id: 'partners', effects: { growth: 1.05, arpu: 0.9, b2b: 1.1 } },
    { id: 'openSource', effects: { growth: 1.2, arpu: 0.85, hypePerDay: 0.02 } },
  ],
  ai: [
    { id: 'labApi', effects: {} },
    { id: 'openModel', effects: { hosting: 0.85, stabilityPerDay: -0.03 }, tasks: { INFRA: 1 } },
    {
      id: 'inHouse',
      effects: { hosting: 1.25, expenses: 1.1, hypePerDay: 0.04 },
      tasks: { INFRA: 2 },
    },
    { id: 'onDevice', effects: { growth: 0.9, hosting: 0.7 }, tasks: { BUGFIX: 1 } },
  ],
};

/** Option d'une liste par son id (la référence si l'id n'existe pas pour ce produit). */
function variantOf(list: readonly ProjectVariant[], id: string): ProjectVariant {
  return list.find((variant) => variant.id === id) ?? list[0] ?? { id: '', effects: {} };
}

/** Option de référence (la première) de chaque choix propre au produit. */
export function defaultVariants(type: ProjectType): { focus: string; channel: string } {
  return {
    focus: PROJECT_FOCUSES[type][0]?.id ?? '',
    channel: PROJECT_CHANNELS[type][0]?.id ?? '',
  };
}

/**
 * Choix conseillés pour chaque produit, affichés dans l'assistant (une étoile). Ce ne sont que
 * des conseils : tous les choix restent possibles.
 */
export const PROJECT_RECOMMENDED: Record<
  ProjectType,
  {
    audience: ProjectAudience;
    pricing: PricingModel;
    stack: ProjectStack;
    firstHire: ProjectFirstHire;
  }
> = {
  app: { audience: 'public', pricing: 'FREEMIUM', stack: 'modern', firstHire: 'FULLSTACK' },
  game: { audience: 'public', pricing: 'ONE_TIME', stack: 'modern', firstHire: 'DESIGNER' },
  web: { audience: 'public', pricing: 'FREE_ADS', stack: 'proven', firstHire: 'FULLSTACK' },
  saas: {
    audience: 'business',
    pricing: 'SUBSCRIPTION',
    stack: 'proven',
    firstHire: 'PRODUCT_OWNER',
  },
  ai: { audience: 'business', pricing: 'SUBSCRIPTION', stack: 'bleeding', firstHire: 'AI_AGENT' },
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

/** Public visé : le grand public sert de référence. */
export const PROJECT_AUDIENCE_EFFECTS: Record<ProjectAudience, ProfileDelta> = {
  public: {},
  /** Entreprises : peu de clients, mais des contrats qui paient et qui durent. */
  business: { growth: 0.85, churn: 0.9, arpu: 1.1, b2b: 1.3 },
  /** Niche de passionnés : petite communauté, très fidèle, qui fait du bruit. */
  niche: { growth: 0.8, churn: 0.8, arpu: 1.15, hypePerDay: 0.02 },
};

/** Stratégie de la direction : l'équilibre sert de référence. */
export const PROJECT_STRATEGY_EFFECTS: Record<ProjectStrategy, ProfileDelta> = {
  /** Croissance à tout prix : on recrute, on dépense, on livre vite et on s'endette. */
  growth: { growth: 1.2, expenses: 1.15, debt: 1.15, hypePerDay: 0.02 },
  balanced: {},
  /** Rentabilité : chaque euro compte, la croissance attend. */
  profit: { growth: 0.9, expenses: 0.88 },
  /** Qualité : on prend le temps de bien faire, le produit tient. */
  quality: { growth: 0.92, debt: 0.75, stabilityPerDay: 0.08 },
};

/** Choix techniques : les outils modernes servent de référence. */
export const PROJECT_STACK_EFFECTS: Record<ProjectStack, ProfileDelta> = {
  /** Éprouvés : rien ne casse, personne n'en parle. */
  proven: { debt: 0.85, stabilityPerDay: 0.05, hypePerDay: -0.02 },
  modern: {},
  /** Expérimentaux : la tech fait le buzz, mais tout bouge sous les pieds. */
  bleeding: { debt: 1.25, stabilityPerDay: -0.08, hypePerDay: 0.04, hosting: 0.95 },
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

/**
 * Projet proposé par défaut : les choix « de référence » (grand public, freemium, équilibre,
 * outils modernes, premier dev tiré au hasard) ne changent rien au jeu d'origine.
 */
export const DEFAULT_PROJECT: Readonly<Project> = {
  type: 'app',
  focus: 'utility',
  channel: 'both',
  theme: 'health',
  audience: 'public',
  pricing: 'FREEMIUM',
  strategy: 'balanced',
  stack: 'modern',
  firstHire: 'random',
};

/**
 * Les choix après le type et le thème tiennent en une lettre chacun dans la graine (elle est
 * limitée à 64 caractères). L'ordre des listes ne doit plus changer : il fixe ces lettres.
 */
const CODES = {
  audience: { list: PROJECT_AUDIENCES, letters: 'pbn' },
  pricing: { list: PRICING_MODELS, letters: 'afso' },
  strategy: { list: PROJECT_STRATEGIES, letters: 'gbpq' },
  stack: { list: PROJECT_STACKS, letters: 'pmx' },
  firstHire: { list: PROJECT_FIRST_HIRES, letters: '01234567' },
} as const;
type CodedChoice = keyof typeof CODES;
const CODED_CHOICES: readonly CodedChoice[] = [
  'audience',
  'pricing',
  'strategy',
  'stack',
  'firstHire',
];

function encode<K extends CodedChoice>(key: K, value: Project[K]): string {
  const { list, letters } = CODES[key];
  return letters[(list as readonly string[]).indexOf(value)] ?? letters.charAt(0);
}

function decode<K extends CodedChoice>(key: K, letter: string | undefined): Project[K] | null {
  const { list, letters } = CODES[key];
  const index = letter === undefined ? -1 : letters.indexOf(letter);
  return index < 0 ? null : (list[index] as Project[K]);
}

/**
 * `project:<type>-<thème>-<5 lettres><2 chiffres>:` ; les chiffres sont l'index des deux choix
 * propres au produit. Les anciens formats (sans chiffres, sans lettres) restent lisibles, avec
 * les choix de référence.
 */
const PROJECT_SEED = /^project:([a-z]+)-([a-z]+)(?:-([a-z0-9]{5})([0-9]{2})?)?:/;

/** Graine d'une partie avec un projet : le projet, puis la graine habituelle. */
export function projectSeed(project: Project, base: string): string {
  const codes = CODED_CHOICES.map((key) => encode(key, project[key])).join('');
  const index = (list: readonly ProjectVariant[], id: string) =>
    Math.max(
      0,
      list.findIndex((variant) => variant.id === id),
    );
  const variants = `${index(PROJECT_FOCUSES[project.type], project.focus)}${index(
    PROJECT_CHANNELS[project.type],
    project.channel,
  )}`;
  return `project:${project.type}-${project.theme}-${codes}${variants}:${base}`;
}

/** Projet écrit dans la graine, ou null (graine sans projet, ou projet inconnu). */
export function projectOfSeed(seed: string): Project | null {
  const match = PROJECT_SEED.exec(seed);
  if (!match) return null;
  const type = ProjectTypeSchema.safeParse(match[1]);
  const theme = ProjectThemeSchema.safeParse(match[2]);
  if (!type.success || !theme.success) return null;
  const project: Project = {
    ...DEFAULT_PROJECT,
    ...defaultVariants(type.data),
    type: type.data,
    theme: theme.data,
  };
  const codes = match[3];
  if (codes === undefined) return project;
  const audience = decode('audience', codes[0]);
  const pricing = decode('pricing', codes[1]);
  const strategy = decode('strategy', codes[2]);
  const stack = decode('stack', codes[3]);
  const firstHire = decode('firstHire', codes[4]);
  if (!audience || !pricing || !strategy || !stack || !firstHire) return null;
  const digits = match[4];
  const focus = PROJECT_FOCUSES[type.data][Number(digits?.[0] ?? 0)];
  const channel = PROJECT_CHANNELS[type.data][Number(digits?.[1] ?? 0)];
  if (!focus || !channel) return null;
  return {
    ...project,
    focus: focus.id,
    channel: channel.id,
    audience,
    pricing,
    strategy,
    stack,
    firstHire,
  };
}

/** Effets de chaque choix du projet, dans l'ordre des étapes. */
export function projectDeltas(project: Project): ProfileDelta[] {
  return [
    PROJECT_TYPE_EFFECTS[project.type],
    variantOf(PROJECT_FOCUSES[project.type], project.focus).effects,
    variantOf(PROJECT_CHANNELS[project.type], project.channel).effects,
    PROJECT_THEME_EFFECTS[project.theme],
    PROJECT_AUDIENCE_EFFECTS[project.audience],
    PROJECT_STRATEGY_EFFECTS[project.strategy],
    PROJECT_STACK_EFFECTS[project.stack],
  ];
}

/** Leviers d'un projet : les multiplicateurs de chaque choix se multiplient, les ajouts s'ajoutent. */
export function projectProfile(project: Project | null): ProjectProfile {
  if (!project) return NEUTRAL_PROJECT_PROFILE;
  const profile: ProjectProfile = { ...NEUTRAL_PROJECT_PROFILE };
  for (const delta of projectDeltas(project)) {
    for (const lever of FACTOR_LEVERS) profile[lever] *= delta[lever] ?? 1;
    for (const lever of ADDITIVE_LEVERS) profile[lever] += delta[lever] ?? 0;
  }
  return profile;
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
export const PROJECT_TASK_WEIGHTS: Record<ProjectType, Readonly<Record<TaskType, number>>> = {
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

/** La stratégie et les choix techniques déplacent un peu le mélange des tâches. */
const STRATEGY_TASK_SHIFT: Record<ProjectStrategy, TaskShift> = {
  growth: { FEATURE: 1 },
  balanced: {},
  profit: {},
  quality: { REFACTO: 1, BUGFIX: 1 },
};
const STACK_TASK_SHIFT: Record<ProjectStack, TaskShift> = {
  proven: {},
  modern: {},
  bleeding: { BUGFIX: 1, INFRA: 1 },
};

/**
 * Poids des types de tâche de code pour un projet (produit et ses deux choix propres, stratégie,
 * choix techniques).
 */
export function projectTaskWeights(project: Project): Record<TaskType, number> {
  const base = PROJECT_TASK_WEIGHTS[project.type];
  const shifts: TaskShift[] = [
    variantOf(PROJECT_FOCUSES[project.type], project.focus).tasks ?? {},
    variantOf(PROJECT_CHANNELS[project.type], project.channel).tasks ?? {},
    STRATEGY_TASK_SHIFT[project.strategy],
    STACK_TASK_SHIFT[project.stack],
  ];
  const weight = (type: TaskType) =>
    shifts.reduce((sum, shift) => sum + (shift[type] ?? 0), base[type]);
  return {
    FEATURE: weight('FEATURE'),
    REFACTO: weight('REFACTO'),
    BUGFIX: weight('BUGFIX'),
    INFRA: weight('INFRA'),
  };
}
