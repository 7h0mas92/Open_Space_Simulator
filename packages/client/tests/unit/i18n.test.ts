import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/en.json';
import fr from '../../src/i18n/fr.json';
import {
  ERROR_CODES,
  PRICING_MODELS,
  PROJECT_FIRST_HIRES,
  PROJECT_STRATEGIES,
  PROJECT_THEMES,
  PROJECT_TYPES,
} from '@oss/shared';

/** Liste toutes les clés d'un objet de traduction : "auth.login", "errors.NOT_FOUND"... */
function keysOf(object: object, prefix = ''): string[] {
  return Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? keysOf(value as object, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

describe('Traductions', () => {
  it('le français et l’anglais ont exactement les mêmes clés', () => {
    expect(keysOf(en).sort()).toEqual(keysOf(fr).sort());
  });

  it('aucune traduction n’est vide', () => {
    for (const translations of [fr, en]) {
      const empty = keysOf(translations).filter((key) => {
        const value = key
          .split('.')
          .reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], translations);
        return typeof value !== 'string' || value.trim() === '';
      });
      expect(empty).toEqual([]);
    }
  });

  it('chaque code d’erreur de l’API a un message traduit', () => {
    for (const code of [...ERROR_CODES, 'NETWORK_ERROR']) {
      expect(fr.errors).toHaveProperty(code);
      expect(en.errors).toHaveProperty(code);
    }
  });

  it('chaque produit a ses propres textes à chaque étape de la création du projet', () => {
    for (const { project } of [fr, en]) {
      const titles = new Set<string>();
      for (const type of PROJECT_TYPES) {
        for (const step of [
          'theme',
          'audience',
          'pricing',
          'strategy',
          'stack',
          'firstHire',
          'name',
        ])
          titles.add(project.stepsByType[type][step as 'theme'].title);
        for (const model of PRICING_MODELS)
          expect(project.pricingByType[type][model].name).toBeTruthy();
        for (const strategy of PROJECT_STRATEGIES)
          expect(project.strategyByType[type][strategy].name).toBeTruthy();
        for (const theme of PROJECT_THEMES) expect(project.themeByType[type][theme]).toBeTruthy();
        for (const hire of PROJECT_FIRST_HIRES)
          if (hire !== 'random') expect(project.firstHireByType[type][hire]).toBeTruthy();
      }
      // Aucun titre partagé entre deux produits : 7 étapes × 5 produits.
      expect(titles.size).toBe(7 * PROJECT_TYPES.length);
    }
  });
});
