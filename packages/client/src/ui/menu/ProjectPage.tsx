import {
  BALANCE,
  COMPANY_NAME_MAX,
  DEFAULT_PROJECT,
  PRICING_MODEL_INFO,
  PRICING_MODELS,
  PROJECT_AUDIENCE_EFFECTS,
  PROJECT_AUDIENCES,
  PROJECT_FIRST_HIRES,
  PROJECT_STACK_EFFECTS,
  PROJECT_STACKS,
  PROJECT_STRATEGIES,
  PROJECT_STRATEGY_EFFECTS,
  PROJECT_THEME_EFFECTS,
  PROJECT_THEMES,
  PROJECT_TYPE_EFFECTS,
  PROJECT_TYPES,
  companyName,
  projectProfile,
  type GameMode,
  type PricingModel,
  type Project,
  type ProjectProfile,
} from '@oss/shared';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { localized } from '../game/format';
import { useGame } from '../store/game';
import { MODE_ICONS } from './ModePicker';
import {
  PROJECT_AUDIENCE_ICONS,
  PROJECT_FIRST_HIRE_ICONS,
  PROJECT_STACK_ICONS,
  PROJECT_STRATEGY_ICONS,
  PROJECT_THEME_ICONS,
  PROJECT_TYPE_ICONS,
} from './projectIcons';

type Lever = keyof ProjectProfile;
const LEVERS: readonly Lever[] = [
  'growth',
  'churn',
  'arpu',
  'b2b',
  'hosting',
  'expenses',
  'debt',
  'hypePerDay',
  'stabilityPerDay',
];
/** Leviers où une baisse est une bonne nouvelle (moins de départs, de frais, de dette). */
const LOWER_IS_BETTER: ReadonlySet<Lever> = new Set(['churn', 'hosting', 'expenses', 'debt']);
const DAYS_PER_SPRINT = 14;

interface Effect {
  lever: Lever;
  text: string;
  good: boolean;
}

/**
 * Effets d'un profil, en clair : « +15 % » pour un multiplicateur ; pour la hype, le niveau de
 * fond gagné ; pour la stabilité, les points gagnés par sprint.
 */
function useEffects(): (profile: Partial<ProjectProfile>) => Effect[] {
  const { t } = useTranslation();
  const signed = (value: number) => `${value > 0 ? '+' : '−'}${Math.abs(value)}`;
  return (profile) =>
    LEVERS.flatMap((lever): Effect[] => {
      const value = profile[lever];
      if (value === undefined) return [];
      if (lever === 'hypePerDay' || lever === 'stabilityPerDay') {
        const points =
          lever === 'hypePerDay'
            ? Math.round(value / BALANCE.hype.dailyReversion)
            : Math.round(value * DAYS_PER_SPRINT * 10) / 10;
        if (points === 0) return [];
        return [
          {
            lever,
            text: t(`project.levers.${lever}`, { value: signed(points) }),
            good: points > 0,
          },
        ];
      }
      const percent = Math.round((value - 1) * 100);
      if (percent === 0) return [];
      return [
        {
          lever,
          text: t(`project.levers.${lever}`, { value: `${signed(percent)} %` }),
          good: LOWER_IS_BETTER.has(lever) ? percent < 0 : percent > 0,
        },
      ];
    });
}

/** Effets d'un modèle économique, comparés au freemium (le modèle de référence). */
function pricingDelta(model: PricingModel): Partial<ProjectProfile> {
  const info = PRICING_MODEL_INFO[model];
  return { growth: info.acquisition, churn: info.churn, arpu: info.arpu };
}

function EffectList({ effects, empty }: { effects: readonly Effect[]; empty?: string }) {
  if (effects.length === 0) return empty ? <p className="project-neutral">{empty}</p> : null;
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

function randomProject(): Project {
  return {
    type: randomOf(PROJECT_TYPES, DEFAULT_PROJECT.type),
    theme: randomOf(PROJECT_THEMES, DEFAULT_PROJECT.theme),
    audience: randomOf(PROJECT_AUDIENCES, DEFAULT_PROJECT.audience),
    pricing: randomOf(PRICING_MODELS, DEFAULT_PROJECT.pricing),
    strategy: randomOf(PROJECT_STRATEGIES, DEFAULT_PROJECT.strategy),
    stack: randomOf(PROJECT_STACKS, DEFAULT_PROJECT.stack),
    firstHire: randomOf(PROJECT_FIRST_HIRES, DEFAULT_PROJECT.firstHire),
  };
}

/** Un nom de startup au hasard, du même générateur que les noms du classement. */
function randomName(): string {
  return companyName(Math.random().toString(36));
}

/** Une option d'une étape : icône, nom, phrase d'accroche et effets. */
interface Choice<T extends string> {
  value: T;
  icon: string;
  name: string;
  pitch: string;
  effects: Effect[];
}

/** Grille de cartes à choix unique (boutons radio accessibles). */
function ChoiceGrid<T extends string>({
  label,
  choices,
  value,
  onPick,
  compact,
}: {
  label: string;
  choices: readonly Choice<T>[];
  value: T;
  onPick: (value: T) => void;
  compact?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <div
      className={`project-choices ${compact ? 'compact' : ''}`}
      role="radiogroup"
      aria-label={label}
    >
      {choices.map((choice) => (
        <button
          key={choice.value}
          type="button"
          role="radio"
          aria-checked={value === choice.value}
          className={`project-card ${value === choice.value ? 'selected' : ''}`}
          onClick={() => onPick(choice.value)}
          data-testid={`project-choice-${choice.value}`}
        >
          <span className="project-card-head">
            <span className="mode-icon" aria-hidden="true">
              {choice.icon}
            </span>
            <strong>{choice.name}</strong>
          </span>
          <small>{choice.pitch}</small>
          <EffectList effects={choice.effects} empty={t('project.neutral')} />
        </button>
      ))}
    </div>
  );
}

const STEPS = [
  'type',
  'theme',
  'audience',
  'pricing',
  'strategy',
  'stack',
  'firstHire',
  'name',
] as const;
type Step = (typeof STEPS)[number];

/**
 * Écran « Nouveau projet » : le joueur crée sa startup de A à Z, en huit étapes (produit,
 * thème, public, modèle économique, stratégie, technique, premier dev, nom). Chaque choix
 * affiche ses effets tels que la simulation les applique (`projectProfile`), et la fiche du
 * projet se met à jour à côté.
 */
export function ProjectPage({ mode }: { mode: GameMode }) {
  const { t, i18n } = useTranslation();
  const start = useGame((s) => s.start);
  const loading = useGame((s) => s.loading);
  const [project, setProject] = useState<Project>(DEFAULT_PROJECT);
  const [name, setName] = useState(randomName);
  const [step, setStep] = useState(0);
  const effects = useEffects();
  const current: Step = STEPS[step] ?? 'type';
  const last = step === STEPS.length - 1;
  const set =
    <K extends keyof Project>(key: K) =>
    (value: Project[K]) =>
      setProject({ ...project, [key]: value });

  const choices = {
    type: PROJECT_TYPES.map((value) => ({
      value,
      icon: PROJECT_TYPE_ICONS[value],
      name: t(`project.types.${value}.name`),
      pitch: t(`project.types.${value}.pitch`),
      effects: effects(PROJECT_TYPE_EFFECTS[value]),
    })),
    theme: PROJECT_THEMES.map((value) => ({
      value,
      icon: PROJECT_THEME_ICONS[value],
      name: t(`project.themes.${value}.name`),
      pitch: t(`project.themes.${value}.pitch`),
      effects: effects(PROJECT_THEME_EFFECTS[value]),
    })),
    audience: PROJECT_AUDIENCES.map((value) => ({
      value,
      icon: PROJECT_AUDIENCE_ICONS[value],
      name: t(`project.audiences.${value}.name`),
      pitch: t(`project.audiences.${value}.pitch`),
      effects: effects(PROJECT_AUDIENCE_EFFECTS[value]),
    })),
    pricing: PRICING_MODELS.map((value) => ({
      value,
      icon: PRICING_MODEL_INFO[value].icon,
      name: localized(PRICING_MODEL_INFO[value].name, i18n.language),
      pitch: localized(PRICING_MODEL_INFO[value].description, i18n.language),
      effects: effects(pricingDelta(value)),
    })),
    strategy: PROJECT_STRATEGIES.map((value) => ({
      value,
      icon: PROJECT_STRATEGY_ICONS[value],
      name: t(`project.strategies.${value}.name`),
      pitch: t(`project.strategies.${value}.pitch`),
      effects: effects(PROJECT_STRATEGY_EFFECTS[value]),
    })),
    stack: PROJECT_STACKS.map((value) => ({
      value,
      icon: PROJECT_STACK_ICONS[value],
      name: t(`project.stacks.${value}.name`),
      pitch: t(`project.stacks.${value}.pitch`),
      effects: effects(PROJECT_STACK_EFFECTS[value]),
    })),
    firstHire: PROJECT_FIRST_HIRES.map((value) => ({
      value,
      icon: PROJECT_FIRST_HIRE_ICONS[value],
      name: value === 'random' ? t('project.firstHireRandom.name') : t(`roles.${value}`),
      pitch:
        value === 'random' ? t('project.firstHireRandom.pitch') : t(`roleDescriptions.${value}`),
      effects: [],
    })),
  };

  /** Les lignes de la fiche du projet : une par étape, avec le choix fait. */
  const sheet: { step: Step; icon: string; label: string; value: string }[] = [
    ...(['type', 'theme', 'audience', 'pricing', 'strategy', 'stack', 'firstHire'] as const).map(
      (key) => {
        const choice = (choices[key] as readonly Choice<string>[]).find(
          (c) => c.value === project[key],
        );
        return {
          step: key,
          icon: choice?.icon ?? '',
          label: t(`project.steps.${key}.short`),
          value: choice?.name ?? '',
        };
      },
    ),
    { step: 'name', icon: '🏷️', label: t('project.steps.name.short'), value: name },
  ];

  const total = effects(projectProfile(project));
  const pricingEffects = effects(pricingDelta(project.pricing));

  const launch = () =>
    void start({ mode, project, ...(name.trim() ? { companyName: name.trim() } : {}) });

  let body: ReactNode;
  if (current === 'name') {
    body = (
      <div className="project-name">
        <label htmlFor="project-name-input">{t('project.nameLabel')}</label>
        <div className="project-name-row">
          <input
            id="project-name-input"
            type="text"
            value={name}
            maxLength={COMPANY_NAME_MAX}
            autoComplete="off"
            onChange={(event) => setName(event.target.value)}
            data-testid="project-name"
          />
          <button type="button" onClick={() => setName(randomName())}>
            🎲 {t('project.nameRandom')}
          </button>
        </div>
        <small className="hint">{t('project.nameHint')}</small>
      </div>
    );
  } else {
    const key = current;
    body = (
      <ChoiceGrid
        label={t(`project.steps.${key}.title`)}
        choices={choices[key] as readonly Choice<Project[typeof key]>[]}
        value={project[key]}
        onPick={set(key) as (value: Project[typeof key]) => void}
        compact={key === 'theme' || key === 'firstHire'}
      />
    );
  }

  return (
    <div className="project-page">
      <p className="hint">{t('project.intro')}</p>

      <ol className="project-steps" aria-label={t('project.stepsLabel')}>
        {STEPS.map((id, index) => (
          <li key={id}>
            <button
              type="button"
              className={`${index === step ? 'current' : ''} ${index < step ? 'done' : ''}`}
              aria-current={index === step ? 'step' : undefined}
              onClick={() => setStep(index)}
              data-testid={`project-step-${id}`}
            >
              <span className="project-step-number">{index + 1}</span>
              <span className="project-step-label">{t(`project.steps.${id}.short`)}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="project-layout">
        <section className="project-step" aria-labelledby="project-step-title">
          <header className="project-step-head">
            <p className="project-step-count">
              {t('project.stepCount', { step: step + 1, total: STEPS.length })}
            </p>
            <h2 id="project-step-title">{t(`project.steps.${current}.title`)}</h2>
            <p className="hint">{t(`project.steps.${current}.hint`)}</p>
          </header>
          {body}
          <nav className="project-nav">
            <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>
              ← {t('project.previous')}
            </button>
            {last ? (
              <button
                type="button"
                className="primary"
                disabled={loading}
                onClick={launch}
                data-testid="project-start"
              >
                ▶ {t('project.start')}
              </button>
            ) : (
              <button
                type="button"
                className="primary"
                onClick={() => setStep(step + 1)}
                data-testid="project-next"
              >
                {t('project.next')} →
              </button>
            )}
          </nav>
        </section>

        <aside className="project-sheet" aria-labelledby="project-sheet-title">
          <h2 id="project-sheet-title">
            {PROJECT_TYPE_ICONS[project.type]} {name.trim() || t('project.unnamed')}
          </h2>
          <p className="hint">
            {MODE_ICONS[mode]} {t('project.modeLine', { mode: t(`modes.${mode}.name`) })}
          </p>
          <dl className="project-sheet-list">
            {sheet.map((row) => (
              <div key={row.step}>
                <dt>{row.label}</dt>
                <dd>
                  <button type="button" onClick={() => setStep(STEPS.indexOf(row.step))}>
                    <span aria-hidden="true">{row.icon} </span>
                    {row.value}
                  </button>
                </dd>
              </div>
            ))}
          </dl>
          <h3>{t('project.sheetEffects')}</h3>
          <EffectList effects={total} empty={t('project.neutral')} />
          {pricingEffects.length > 0 && (
            <p className="hint project-sheet-note">
              {t('project.pricingNote', {
                model: localized(PRICING_MODEL_INFO[project.pricing].name, i18n.language),
              })}
            </p>
          )}
          <div className="project-actions">
            <button
              type="button"
              onClick={() => {
                setProject(randomProject());
                setName(randomName());
              }}
              disabled={loading}
              data-testid="project-random"
            >
              🎲 {t('project.random')}
            </button>
            <button
              type="button"
              className="primary"
              disabled={loading}
              onClick={launch}
              data-testid="project-start-now"
            >
              ▶ {t('project.start')}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
