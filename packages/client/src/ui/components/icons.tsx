import {
  Banknote,
  Briefcase,
  BrickWall,
  BrushCleaning,
  Building2,
  CalendarDays,
  Cat,
  ChartLine,
  Coffee,
  Compass,
  ConciergeBell,
  Copyright,
  Flame,
  FlaskConical,
  Hammer,
  Landmark,
  MessageSquare,
  Presentation,
  Receipt,
  Save,
  Server,
  Settings,
  Shield,
  SquareKanban,
  Target,
  TrendingUp,
  Trophy,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { GaugeName } from '../../view/types';
import type { PanelId } from '../store/game';

/*
 * Icônes de l'interface (refonte UX/UI) : un jeu d'icônes dessinées (Lucide, licence ISC) pour
 * les boutons du HUD, du dock et l'en-tête des panneaux, pour un rendu identique sur tous les
 * appareils. Les emojis restent dans les contenus (cartes, personnages, événements).
 * Une icône est toujours décorative : le bouton qui la porte a son propre libellé.
 */

const PANEL_LUCIDE: Record<PanelId | 'build', LucideIcon> = {
  kanban: SquareKanban,
  team: Users,
  hiring: UserPlus,
  group: Landmark,
  meetings: CalendarDays,
  premises: Building2,
  tickets: Presentation,
  pets: Cat,
  servers: Server,
  lobby: ConciergeBell,
  cleaning: BrushCleaning,
  business: Banknote,
  subscriptions: Receipt,
  funding: Briefcase,
  career: Compass,
  mission: Target,
  market: TrendingUp,
  research: FlaskConical,
  build: Hammer,
  dashboard: ChartLine,
  slack: MessageSquare,
  saves: Save,
  leaderboard: Trophy,
  settings: Settings,
  credits: Copyright,
};

const GAUGE_LUCIDE: Record<GaugeName, LucideIcon> = {
  treasury: Wallet,
  coffee: Coffee,
  debt: BrickWall,
  stability: Shield,
  hype: Flame,
  users: Users,
};

/** Taille par défaut des icônes de bouton, en pixels (suit le texte via `em` en CSS). */
const SIZE = 20;

/** Icône d'un panneau de jeu (ou du mode construction), décorative. */
export function PanelIcon({ id, size = SIZE }: { id: PanelId | 'build'; size?: number }) {
  const Icon = PANEL_LUCIDE[id];
  return <Icon className="ui-icon" size={size} strokeWidth={2} aria-hidden="true" />;
}

/** Icône d'une jauge, colorée par la jauge (`--gauge-color`), décorative. */
export function GaugeIcon({ name, size = SIZE }: { name: GaugeName; size?: number }) {
  const Icon = GAUGE_LUCIDE[name];
  return <Icon className="ui-icon" size={size} strokeWidth={2.25} aria-hidden="true" />;
}
