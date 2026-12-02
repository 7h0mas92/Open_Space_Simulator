import type { BackdropFactory } from './types';
import { withAlpha } from './types';

/** Un ticket du Kanban de fond. */
export interface GhostTicket {
  /** Colonne de départ (0 à 3) et décalage de phase : les tickets ne bougent pas ensemble. */
  readonly column: number;
  readonly phase: number;
  /** Position verticale en fraction de la hauteur utile. */
  readonly row: number;
  readonly bug: boolean;
}

/** Durée qu'un ticket passe dans une colonne, glissement compris. */
export const STEP_MS = 9000;

/** Position horizontale d'un ticket en colonnes (0 à 4), glissement compris. Fonction pure. */
export function ticketColumn(ticket: GhostTicket, time: number, animate: boolean): number {
  if (!animate) return ticket.column;
  const progress = time / STEP_MS + ticket.phase;
  const step = Math.floor(progress);
  // Il reste en place les deux premiers tiers de l'étape, puis glisse vers la colonne suivante.
  const slide = Math.min(1, Math.max(0, (progress - step) * 3 - 2));
  return ((ticket.column + step) % 4) + slide;
}

/** Piste F : un grand Kanban flou dont les tickets glissent vers « Fait », bugs en rouge. */
export const kanbanScene: BackdropFactory = (random, palette, texts) => {
  const tickets: GhostTicket[] = Array.from({ length: 16 }, () => ({
    column: Math.floor(random() * 4),
    phase: random() * 4,
    row: random(),
    bug: random() < 0.15,
  }));
  return {
    draw(ctx, { width: W, height: H, time, animate }) {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, W, H);
      const columnWidth = W / 4;
      const gap = W * 0.01;
      ctx.font = `600 ${Math.round(Math.max(12, W * 0.012))}px system-ui, sans-serif`;
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
        ctx.fillRect(i * columnWidth + gap, H * 0.05, columnWidth - gap * 2, H * 0.9);
        ctx.fillStyle = withAlpha(palette.text, 0.35);
        ctx.fillText(texts.columns[i] ?? '', i * columnWidth + gap * 2.5, H * 0.1);
      }
      const ticketHeight = H * 0.06;
      for (const ticket of tickets) {
        const position = ticketColumn(ticket, time, animate);
        // Depuis « Fait », le ticket s'efface au lieu de sortir de l'écran, puis repart de « À faire ».
        const fade = position > 3 ? 1 - (position - 3) : 1;
        const x = Math.min(position, 3) * columnWidth + gap * 2;
        const y = H * 0.14 + ticket.row * H * 0.74;
        const color = ticket.bug ? palette.danger : palette.text;
        ctx.fillStyle = withAlpha(color, (ticket.bug ? 0.4 : 0.2) * fade);
        ctx.fillRect(x, y, columnWidth - gap * 4, ticketHeight);
        ctx.fillStyle = withAlpha(ticket.bug ? palette.danger : palette.accent, 0.7 * fade);
        ctx.fillRect(x, y, Math.max(3, W * 0.003), ticketHeight);
      }
    },
  };
};
