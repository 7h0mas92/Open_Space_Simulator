import {
  BALANCE,
  DEFAULT_PROJECT,
  PROJECT_THEME_EFFECTS,
  PROJECT_THEMES,
  PROJECT_TYPE_EFFECTS,
  PROJECT_TYPES,
  projectProfile,
  type GameMode,
  type Project,
  type ProjectProfile,
} from '@oss/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGame } from '../store/game';
import { MODE_ICONS } from './ModePicker';
import { PROJECT_THEME_ICONS, PROJECT_TYPE_ICONS } from './projectIcons';

type Lever = keyof ProjectProfile;
const LEVERS: readonly Lever[] = ['growth', 'churn', 'arpu', 'b2b', 'hosting', 'hypePerDay'];
/** Leviers où une baisse est une bonne nouvelle (moins de départs, hébergement moins cher). */
const LOWER_IS_BETTER: ReadonlySet<Lever> = new Set(['churn', 'hosting']);

interface Effect {
  lever: Lever;
  text: string;
  good: boolean;
}

/** Effets d'un profil, en clair : « +15 % » ou, pour la hype, le niveau de fond gagné. */
function useEffects(): (profile: Partial<ProjectProfile>) => Effect[] {
  const { t } = useTranslation();
  return (profile) =>
    LEVERS.flatMap((lever): Effect[] => {
      const value = profile[lever];
      if (value === undefined) return [];
      if (lever === 'hypePerDay') {
        if (value === 0) return [];
        const points = Math.round(value / BALANCE.hype.dailyReversion);
        return [{ lever, text: t('project.levers.hypePerDay', { value: points }), good: true }];
      }
      const percent = Math.round((value - 1) * 100);
      if (percent === 0) return [];
      const sign = percent > 0 ? '+' : '−';
      return [
        {
          lever,
          text: t(`project.levers.${lever}`, { value: `${sign}${Math.abs(percent)} %` }),
          good: LOWER_IS_BETTER.has(lever) ? percent < 0 : percent > 0,
        },
      ];
    });
}

function EffectList({ effects }: { effects: readonly Effect[] }) {
  return (
    <ul className="project-effects">
      {effects.map((effect) => (
        <li key={effect.lever} className={effect.good ? 'good' : 'bad'}>
          {effect.text}
        </li>
      ))}
    </ul>
  );
}

/** Tire un élément au hasard (choix du menu, hors simulation : rien à voir avec la graine). */
function randomOf<T>(items: readonly T[], fallback: T): T {
  return items[Math.floor(Math.random() * items.length)] ?? fallback;
}

/**
 * Écran « Nouveau projet », avant une partie : le joueur choisit ce que construit sa startup
 * (application mobile, jeu vidéo, site web, SaaS, IA) et un thème. Les effets en jeu sont
 * affichés tels que la simulation les applique (`projectProfile`).
 */
export function ProjectPage({ mode }: { mode: GameMode }) {
  const { t } = useTranslation();
  const start = useGame((s) => s.start);
  const loading = useGame((s) => s.loading);
  const [project, setProject] = useState<Project>(DEFAULT_PROJECT);
  const effects = useEffects();
  const typeName = t(`project.types.${project.type}.name`);
  const themeName = t(`project.themes.${project.theme}.name`);

  const surprise = () =>
    setProject({
      type: randomOf(PROJECT_TYPES, DEFAULT_PROJECT.type),
      theme: randomOf(PROJECT_THEMES, DEFAULT_PROJECT.theme),
    });

  return (
    <div className="project-page">
      <p className="hint">{t('project.intro')}</p>

      <section aria-labelledby="project-type-title">
        <h2 id="project-type-title" className="project-heading">
          {t('project.typeHeading')}
        </h2>
        <div className="project-types" role="radiogroup" aria-labelledby="project-type-title">
          {PROJECT_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              role="radio"
              aria-checked={project.type === type}
              className={`project-card ${project.type === type ? 'selected' : ''}`}
              onClick={() => setProject({ ...project, type })}
              data-testid={`project-type-${type}`}
            >
              <span className="project-card-head">
                <span className="mode-icon" aria-hidden="true">
                  {PROJECT_TYPE_ICONS[type]}
                </span>
                <strong>{t(`project.types.${type}.name`)}</strong>
              </span>
              <small>{t(`project.types.${type}.pitch`)}</small>
              <EffectList effects={effects(PROJECT_TYPE_EFFECTS[type])} />
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="project-theme-title">
        <h2 id="project-theme-title" className="project-heading">
          {t('project.themeHeading')}
        </h2>
        <div className="project-themes" role="radiogroup" aria-labelledby="project-theme-title">
          {PROJECT_THEMES.map((theme) => (
            <button
              key={theme}
              type="button"
              role="radio"
              aria-checked={project.theme === theme}
              className={`project-theme ${project.theme === theme ? 'selected' : ''}`}
              onClick={() => setProject({ ...project, theme })}
              data-testid={`project-theme-${theme}`}
            >
              <span aria-hidden="true">{PROJECT_THEME_ICONS[theme]}</span>
              <span className="project-theme-text">
                <strong>{t(`project.themes.${theme}.name`)}</strong>
                <small>
                  {effects(PROJECT_THEME_EFFECTS[theme])
                    .map((effect) => effect.text)
                    .join(' · ')}
                </small>
              </span>
            </button>
          ))}
        </div>
      </section>

      <footer className="project-summary">
        <div className="project-summary-text">
          <strong>
            {PROJECT_TYPE_ICONS[project.type]} {PROJECT_THEME_ICONS[project.theme]}{' '}
            {t('project.summary', { type: typeName, theme: themeName })}
          </strong>
          <small>
            {MODE_ICONS[mode]} {t('project.modeLine', { mode: t(`modes.${mode}.name`) })}
          </small>
          <EffectList effects={effects(projectProfile(project))} />
        </div>
        <div className="project-actions">
          <button type="button" onClick={surprise} disabled={loading}>
            🎲 {t('project.random')}
          </button>
          <button
            type="button"
            className="primary"
            disabled={loading}
            onClick={() => void start({ mode, project })}
            data-testid="project-start"
          >
            ▶ {t('project.start')}
          </button>
        </div>
      </footer>
    </div>
  );
}
