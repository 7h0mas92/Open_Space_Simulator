/**
 * Fond animé du menu principal : types communs aux quatre scènes (New York, tableau de bord,
 * Kanban, mur de code). Chaque scène est dessinée en Canvas 2D, sans Three.js ni image : le menu
 * reste léger et s'affiche avant le chargement du moteur 3D.
 *
 * Le hasard d'une scène (immeubles, tickets, lignes de code) vient d'un générateur passé en
 * paramètre, jamais du RNG de la partie : le fond est purement décoratif.
 */

/** Générateur pseudo-aléatoire : renvoie un nombre dans [0, 1[. */
export type Random = () => number;

/** Couleurs lues dans les jetons CSS de la refonte « Bureau de nuit » (voir styles.css). */
export interface BackdropPalette {
  readonly bg: string;
  readonly accent: string;
  readonly info: string;
  readonly danger: string;
  readonly good: string;
  readonly text: string;
}

/** Textes traduits affichés dans les scènes (bandeau, colonnes, commits…). */
export interface BackdropTexts {
  /** Brèves du bandeau défilant du tableau de bord. */
  readonly news: readonly string[];
  /** Les quatre colonnes du Kanban. */
  readonly columns: readonly string[];
  /** Messages de commit du mur de code. */
  readonly commits: readonly string[];
  /** Compte à rebours du tableau de bord : « 18 mois », « 18 months »… */
  readonly months: (count: number) => string;
  readonly ciPassed: string;
  readonly ciFailed: string;
}

/** Une image à dessiner. */
export interface BackdropFrame {
  /** Taille du canvas en pixels physiques. */
  readonly width: number;
  readonly height: number;
  /** Pixels physiques par pixel CSS : garde les bandeaux à la même taille sur tous les écrans. */
  readonly pixelRatio: number;
  /** Temps écoulé en millisecondes ; figé à 0 quand les animations sont réduites. */
  readonly time: number;
  /** Faux avec « Réduire les animations » : la scène dessine une image fixe. */
  readonly animate: boolean;
}

export interface BackdropScene {
  draw(ctx: CanvasRenderingContext2D, frame: BackdropFrame): void;
}

export type BackdropFactory = (
  random: Random,
  palette: BackdropPalette,
  texts: BackdropTexts,
) => BackdropScene;

/** Générateur à graine (LCG) : utile aux tests et pour qu'une scène reste stable pendant sa vie. */
export function seededRandom(seed: number): Random {
  let state = seed >>> 0 || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

/** Couleur CSS hexadécimale (#rrggbb) avec une opacité, pour les dessins semi-transparents. */
export function withAlpha(hex: string, alpha: number): string {
  const match = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match?.[1]) return hex;
  const value = Number.parseInt(match[1], 16);
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 1000) / 1000;
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${a})`;
}

/** Élément d'une liste choisi avec un nombre de [0, 1[ (premier élément si la liste est vide). */
export function pick<T>(list: readonly T[], value: number, fallback: T): T {
  return list[Math.floor(value * list.length)] ?? fallback;
}
