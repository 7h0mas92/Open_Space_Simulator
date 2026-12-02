import { describe, expect, it } from 'vitest';
import rawConfig from '../../vercel.json';

interface HeaderRule {
  readonly source: string;
  readonly headers: readonly { readonly key: string; readonly value: string }[];
}

const config: { readonly headers?: readonly HeaderRule[] } = rawConfig;

describe('vercel.json', () => {
  // Vercel applique ces en-têtes à toutes les réponses, 404 comprises. Un fichier demandé pendant
  // un déploiement et répondu 404 restait alors en cache un an : écran noir jusqu'au vidage du
  // cache. Le service worker met déjà les fichiers du jeu en cache après la première visite.
  it("ne met aucun cache « immutable » d'un an sur les fichiers du jeu", () => {
    const values = (config.headers ?? []).flatMap((rule) =>
      rule.headers.filter((h) => h.key.toLowerCase() === 'cache-control').map((h) => h.value),
    );
    for (const value of values) {
      expect(value).not.toMatch(/immutable/);
      expect(value).not.toMatch(/max-age=[1-9]/);
    }
  });

  it('garde le service worker toujours revalidé', () => {
    const sw = config.headers?.find((rule) => rule.source === '/sw.js');
    expect(sw?.headers).toContainEqual({ key: 'Cache-Control', value: 'no-cache' });
  });
});
