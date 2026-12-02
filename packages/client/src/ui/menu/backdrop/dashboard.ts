import type { BackdropFactory } from './types';
import { withAlpha } from './types';

/** Hauteur du bandeau de brèves, en pixels CSS (le pied de page du menu laisse cette place). */
export const BAND_CSS_PX = 32;

/** Mois restants affichés par le compte à rebours : de 18 à 1, un mois toutes les 1,5 s. */
export function countdownMonths(time: number, animate: boolean): number {
  if (!animate) return 18;
  return 18 - (Math.floor(time / 1500) % 18);
}

/** Piste E : tableau de bord qui s'emballe (trésorerie, utilisateurs, hype, bandeau de brèves). */
export const dashboardScene: BackdropFactory = (random, palette, texts) => {
  const treasuryPhase = random() * 10;
  const usersPhase = random() * 10;
  const hypePhase = random() * 10;
  const news = [...texts.news].sort(() => random() - 0.5).join('   •   ');
  // Trois courbes en fraction de hauteur : trésorerie qui fond, utilisateurs qui montent, hype.
  const curves: [string, (x: number) => number][] = [
    [palette.accent, (x) => 0.2 + 0.55 * ((x * 0.07 + treasuryPhase) % 1)],
    [palette.info, (x) => 0.8 - 0.55 * ((x * 0.05 + usersPhase) % 1) + 0.04 * Math.sin(x * 3)],
    [palette.danger, (x) => 0.5 + 0.25 * Math.sin(x * 1.3 + hypePhase) + 0.08 * Math.sin(x * 7)],
  ];
  return {
    draw(ctx, { width: W, height: H, pixelRatio, time, animate }) {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 10; i++) {
        ctx.beginPath();
        ctx.moveTo(0, (H * i) / 10);
        ctx.lineTo(W, (H * i) / 10);
        ctx.stroke();
      }

      const shift = animate ? time / 3000 : 0;
      ctx.lineWidth = Math.max(2, W * 0.0025);
      for (const [color, curve] of curves) {
        ctx.strokeStyle = withAlpha(color, 0.45);
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const x = i / 120;
          const y = curve(x * 6 + shift) * H * 0.75 + H * 0.06;
          if (i === 0) ctx.moveTo(0, y);
          else ctx.lineTo(x * W, y);
        }
        ctx.stroke();
      }

      const band = BAND_CSS_PX * pixelRatio;
      // Compte à rebours en filigrane, en bas à gauche, sous les boutons du menu.
      const size = Math.round(Math.min(W, H * 1.6) * 0.07);
      ctx.font = `700 ${size}px 'Bricolage Grotesque Variable', system-ui, sans-serif`;
      ctx.fillStyle = withAlpha(palette.accent, 0.1);
      ctx.fillText(texts.months(countdownMonths(time, animate)), W * 0.03, H - band * 1.6);

      // Bandeau de brèves en bas.
      ctx.fillStyle = 'rgba(8, 10, 18, 0.7)';
      ctx.fillRect(0, H - band, W, band);
      ctx.font = `${Math.round(band * 0.42)}px system-ui, sans-serif`;
      ctx.fillStyle = withAlpha(palette.text, 0.55);
      const textWidth = ctx.measureText(news).width + W * 0.1;
      const offset = animate && textWidth > 0 ? (time * 0.06) % textWidth : 0;
      ctx.fillText(news, W - offset, H - band * 0.32);
      ctx.fillText(news, W - offset + textWidth, H - band * 0.32);
    },
  };
};
