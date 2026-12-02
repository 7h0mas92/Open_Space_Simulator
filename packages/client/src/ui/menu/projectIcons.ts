import type { ProjectTheme, ProjectType } from '@oss/shared';

/** Icônes des types de produit et des thèmes (écran « Nouveau projet », HUD). */
export const PROJECT_TYPE_ICONS: Record<ProjectType, string> = {
  app: '📱',
  game: '🎮',
  web: '🌐',
  saas: '💼',
  ai: '🤖',
};

export const PROJECT_THEME_ICONS: Record<ProjectTheme, string> = {
  health: '🩺',
  finance: '💳',
  education: '🎓',
  food: '🍕',
  travel: '✈️',
  green: '🌱',
  social: '💬',
  sport: '⚽',
};
