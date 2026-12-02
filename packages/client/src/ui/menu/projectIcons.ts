import type {
  ProjectAudience,
  ProjectFirstHire,
  ProjectStack,
  ProjectStrategy,
  ProjectTheme,
  ProjectType,
} from '@oss/shared';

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

export const PROJECT_AUDIENCE_ICONS: Record<ProjectAudience, string> = {
  public: '👨‍👩‍👧',
  business: '🏢',
  niche: '🎯',
};

export const PROJECT_STRATEGY_ICONS: Record<ProjectStrategy, string> = {
  growth: '🚀',
  balanced: '⚖️',
  profit: '💰',
  quality: '💎',
};

export const PROJECT_STACK_ICONS: Record<ProjectStack, string> = {
  proven: '🧱',
  modern: '🛠️',
  bleeding: '🧪',
};

export const PROJECT_FIRST_HIRE_ICONS: Record<ProjectFirstHire, string> = {
  random: '🎲',
  SENIOR_BEARD: '🧔',
  TEN_X: '⚡',
  RUSTACEAN: '🦀',
  FULLSTACK: '🧩',
  DESIGNER: '🎨',
  PRODUCT_OWNER: '📋',
  AI_AGENT: '🤖',
};

/** Icônes des choix propres à chaque produit (par id, voir `PROJECT_FOCUSES`). */
export const PROJECT_FOCUS_ICONS: Record<ProjectType, Readonly<Record<string, string>>> = {
  app: { utility: '🧰', community: '💬', matching: '🤝', habits: '📈', camera: '📸' },
  game: { action: '⚔️', rpg: '🧙', casual: '🧩', cozy: '🌻', online: '🌐' },
  web: { shop: '🛒', media: '📰', marketplace: '🏪', comparator: '⚖️', forum: '🗨️' },
  saas: { smb: '🏠', enterprise: '🏛️', developers: '👩‍💻', freelancers: '🧑‍🎨' },
  ai: { assistant: '💬', images: '🖼️', agents: '🦾', copilot: '🧭' },
};

/** Icônes du second choix propre à chaque produit (voir `PROJECT_CHANNELS`). */
export const PROJECT_CHANNEL_ICONS: Record<ProjectType, Readonly<Record<string, string>>> = {
  app: { both: '📱', ios: '✨', android: '🤖', cross: '🔀' },
  game: { pc: '🖥️', console: '🎮', mobile: '📱', vr: '🥽' },
  web: { wordOfMouth: '🗣️', seo: '🔎', social: '📣', ads: '💸' },
  saas: { selfServe: '🖱️', sales: '💼', partners: '🤝', openSource: '🔓' },
  ai: { labApi: '🔌', openModel: '📖', inHouse: '🏗️', onDevice: '📲' },
};
