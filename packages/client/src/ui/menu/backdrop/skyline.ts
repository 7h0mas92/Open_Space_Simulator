import type { BackdropFactory, Random } from './types';
import { withAlpha } from './types';

/** Un immeuble de la ligne d'horizon, en fractions de la largeur et de la hauteur. */
export interface SkylineBuilding {
  readonly x: number;
  readonly width: number;
  readonly height: number;
  /** Seuil d'allumage de chaque fenêtre : elle s'allume quand la nuit dépasse ce seuil. */
  readonly windows: readonly number[];
}

/** Niveau de la rue (fraction de la hauteur) : les taxis roulent en dessous. */
export const STREET = 0.86;
const WINDOW_SLOTS = 64;

/** Plan des immeubles, de gauche à droite, jusqu'à couvrir toute la largeur. Fonction pure. */
export function planSkyline(random: Random): SkylineBuilding[] {
  const buildings: SkylineBuilding[] = [];
  let x = -0.01;
  while (x < 1.01) {
    const width = 0.03 + random() * 0.06;
    // Les tours du centre-droit sont plus hautes : le titre, à gauche, reste lisible.
    const tall = x > 0.45 ? 0.15 : 0;
    const height = 0.2 + tall + random() * 0.45;
    const windows = Array.from({ length: WINDOW_SLOTS }, () => random());
    buildings.push({ x, width, height, windows });
    x += width + 0.004;
  }
  return buildings;
}

/** Part de la nuit selon le temps (cycle d'une minute) : 0 au coucher du soleil, 1 en pleine nuit. */
export function nightShare(time: number, animate: boolean): number {
  if (!animate) return 1;
  return (1 - Math.cos((time / 60000) * Math.PI * 2)) / 2;
}

/** Piste B : New York du soir à la nuit, fenêtres qui s'allument une à une, taxis dans la rue. */
export const skylineScene: BackdropFactory = (random, palette) => {
  const buildings = planSkyline(random);
  const cars = Array.from({ length: 6 }, (_, i) => ({
    start: random(),
    speed: 0.015 + random() * 0.03,
    direction: i % 2 === 0 ? 1 : -1,
  }));
  return {
    draw(ctx, { width: W, height: H, time, animate }) {
      const night = nightShare(time, animate);
      const dusk = 1 - night;
      const sky = ctx.createLinearGradient(0, 0, 0, H * STREET);
      sky.addColorStop(0, `rgb(${18 + 30 * dusk}, ${22 + 18 * dusk}, ${46 + 20 * dusk})`);
      sky.addColorStop(1, `rgb(${36 + 170 * dusk}, ${32 + 80 * dusk}, ${62 + 10 * dusk})`);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      const row = H * 0.03;
      for (const building of buildings) {
        const bx = building.x * W;
        const bw = building.width * W;
        const bh = building.height * H;
        const by = H * STREET - bh;
        ctx.fillStyle = '#151a2b';
        ctx.fillRect(bx, by, bw, bh);
        const columns = Math.max(2, Math.floor(bw / (W * 0.012)));
        const rows = Math.floor(bh / row) - 1;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < columns; c++) {
            const threshold = building.windows[(r * columns + c) % WINDOW_SLOTS] ?? 1;
            if (threshold > night * 0.7) continue;
            ctx.fillStyle = withAlpha(palette.accent, 0.55 + threshold * 0.4);
            ctx.fillRect(
              bx + ((c + 0.3) * bw) / columns,
              by + (r + 0.5) * row,
              (bw / columns) * 0.45,
              row * 0.4,
            );
          }
        }
      }

      ctx.fillStyle = '#0b0e19';
      ctx.fillRect(0, H * STREET, W, H * (1 - STREET));
      for (const car of cars) {
        const travelled = animate ? (time / 1000) * car.speed : 0;
        const x = (((car.start + travelled * car.direction) % 1.1) + 1.1) % 1.1;
        ctx.fillStyle = car.direction > 0 ? palette.accent : palette.danger;
        ctx.fillRect((x - 0.05) * W, H * (car.direction > 0 ? 0.9 : 0.945), W * 0.018, H * 0.012);
      }
    },
  };
};
