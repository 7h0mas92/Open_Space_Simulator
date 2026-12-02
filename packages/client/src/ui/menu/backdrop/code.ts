import type { BackdropFactory } from './types';
import { BAND_CSS_PX } from './dashboard';
import { pick, withAlpha } from './types';

/** Une ligne de code factice : indentation et blocs de couleur (mots-clés, chaînes…). */
export interface CodeLine {
  readonly indent: number;
  readonly tokens: readonly { readonly width: number; readonly color: number }[];
}

/** Durée d'affichage d'un commit et d'un état de la CI. */
export const COMMIT_MS = 4000;

/** Lignes de code factices. Fonction pure. */
export function planCode(random: () => number, count: number): CodeLine[] {
  return Array.from({ length: count }, () => ({
    indent: Math.floor(random() * 4),
    tokens: Array.from({ length: 1 + Math.floor(random() * 4) }, () => ({
      width: 0.03 + random() * 0.09,
      color: Math.floor(random() * 5),
    })),
  }));
}

/** Piste G : un éditeur géant qui défile, un badge de CI qui passe du rouge au vert, des commits. */
export const codeScene: BackdropFactory = (random, palette, texts) => {
  const lines = planCode(random, 64);
  const colors = [palette.accent, palette.info, palette.good, palette.danger, palette.text];
  const offset = Math.floor(random() * texts.commits.length);
  return {
    draw(ctx, { width: W, height: H, pixelRatio, time, animate }) {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, W, H);
      const lineHeight = Math.max(18, H * 0.035);
      const scroll = animate ? (time * 0.012) % (lineHeight * lines.length) : 0;
      const visible = Math.ceil(H / lineHeight) + 2;
      const first = Math.floor(scroll / lineHeight);
      for (let i = 0; i < visible; i++) {
        const line = lines[(first + i) % lines.length];
        if (!line) continue;
        const y = (first + i) * lineHeight - scroll;
        ctx.fillStyle = withAlpha(palette.text, 0.1);
        ctx.fillRect(W * 0.015, y + lineHeight * 0.38, W * 0.015, lineHeight * 0.24);
        let x = W * 0.05 + line.indent * W * 0.025;
        for (const token of line.tokens) {
          ctx.fillStyle = withAlpha(colors[token.color] ?? palette.text, 0.3);
          ctx.fillRect(x, y + lineHeight * 0.32, token.width * W, lineHeight * 0.36);
          x += token.width * W + W * 0.01;
        }
      }

      // Barre d'état en bas : badge de CI et dernier commit.
      const step = animate ? Math.floor(time / COMMIT_MS) : 1;
      const passed = step % 2 === 1;
      const bar = BAND_CSS_PX * pixelRatio;
      ctx.fillStyle = 'rgba(8, 10, 18, 0.75)';
      ctx.fillRect(0, H - bar, W, bar);
      const font = Math.round(bar * 0.42);
      ctx.font = `700 ${font}px system-ui, sans-serif`;
      const label = passed ? texts.ciPassed : texts.ciFailed;
      const badge = ctx.measureText(label).width + font * 1.4;
      ctx.fillStyle = withAlpha(passed ? palette.good : palette.danger, 0.75);
      ctx.fillRect(W * 0.02, H - bar * 0.82, badge, bar * 0.64);
      ctx.fillStyle = palette.bg;
      ctx.fillText(label, W * 0.02 + font * 0.7, H - bar * 0.33);
      ctx.font = `${font}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.fillStyle = withAlpha(palette.text, 0.5);
      const commit = pick(
        texts.commits,
        ((step + offset) % Math.max(1, texts.commits.length)) / Math.max(1, texts.commits.length),
        '',
      );
      ctx.fillText(`git commit -m "${commit}"`, W * 0.02 + badge + font, H - bar * 0.33);
    },
  };
};
