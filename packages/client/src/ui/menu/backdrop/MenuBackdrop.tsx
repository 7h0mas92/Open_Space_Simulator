import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../store/settings';
import { BACKDROPS, pickBackdrop } from './index';
import type { BackdropPalette, BackdropTexts } from './types';

/** 30 images par seconde suffisent pour des mouvements lents, et ménagent la batterie. */
const FRAME_MS = 1000 / 30;

/** Couleurs lues dans les jetons CSS, avec les valeurs de styles.css en secours. */
function readPalette(): BackdropPalette {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
  return {
    bg: token('--bg', '#1b1f2e'),
    accent: token('--accent', '#f5b942'),
    info: token('--info', '#6cc4ff'),
    danger: token('--danger', '#ff8a80'),
    good: token('--good', '#7ddc98'),
    text: token('--text', '#f4f1ea'),
  };
}

/**
 * Fond animé de l'écran d'accueil : une scène parmi quatre, tirée au hasard à chaque chargement
 * (`Math.random`, jamais le RNG de la partie). Canvas 2D derrière le menu, décoratif (masqué
 * aux lecteurs d'écran). Économe : 30 images/s au plus, résolution plafonnée sur téléphone,
 * pause quand l'onglet est caché, image fixe avec « Réduire les animations ».
 */
export function MenuBackdrop() {
  const { t, i18n } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useSettings((s) => s.reducedMotion);
  const [id] = useState(() => pickBackdrop(Math.random));
  const [seed] = useState(() => Math.random());

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const list = (key: string) => {
      const value: unknown = t(key as never, { returnObjects: true });
      return Array.isArray(value) ? value.map(String) : [];
    };
    const texts: BackdropTexts = {
      news: list('menu.backdrop.news'),
      columns: list('menu.backdrop.columns'),
      commits: list('menu.backdrop.commits'),
      months: (count) => String(t('menu.backdrop.months', { count })),
      ciPassed: String(t('menu.backdrop.ciPassed')),
      ciFailed: String(t('menu.backdrop.ciFailed')),
    };
    // Graine fixe pendant la vie du menu : changer de langue ne redessine pas une autre ville.
    let state = Math.floor(seed * 0x7fffffff) || 1;
    const random = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 0x100000000;
    };
    const scene = BACKDROPS[id](random, readPalette(), texts);
    const animate = !reducedMotion;

    let ratio = 1;
    const resize = () => {
      const narrow = window.innerWidth < 768;
      ratio = Math.min(window.devicePixelRatio || 1, narrow ? 1 : 1.5);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    };
    const draw = (time: number) =>
      scene.draw(ctx, {
        width: canvas.width,
        height: canvas.height,
        pixelRatio: ratio,
        time: animate ? time : 0,
        animate,
      });

    const start = performance.now();
    resize();
    draw(0);
    const onResize = () => {
      resize();
      draw(performance.now() - start);
    };
    window.addEventListener('resize', onResize);
    if (!animate) return () => window.removeEventListener('resize', onResize);

    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      last = now;
      draw(now - start);
    };
    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [id, seed, reducedMotion, t, i18n.language]);

  return (
    <div className="home-backdrop" aria-hidden="true" data-backdrop={id}>
      <canvas ref={canvasRef} />
    </div>
  );
}
