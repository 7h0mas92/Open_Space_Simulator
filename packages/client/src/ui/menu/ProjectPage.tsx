import {
  BALANCE,
  COMPANY_NAME_MAX,
  DEFAULT_PROJECT,
  PRICING_MODEL_INFO,
  PRICING_MODELS,
  PROJECT_AUDIENCE_EFFECTS,
  PROJECT_AUDIENCES,
  PROJECT_CHANNELS,
  PROJECT_FOCUSES,
  PROJECT_RECOMMENDED,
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
  defaultVariants,
  projectProfile,
  type GameMode,
  type PricingModel,
  type Project,
  type ProjectProfile,
  type ProjectType,
} from '@oss/shared';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { localized } from '../game/format';
import { useGame } from '../store/game';
import { MODE_ICONS } from './ModePicker';
import {
  PROJECT_AUDIENCE_ICONS,
  PROJECT_CHANNEL_ICONS,
  PROJECT_FIRST_HIRE_ICONS,
  PROJECT_FOCUS_ICONS,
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
  /** Phrase complète, pour les cartes (« +15 % de nouveaux utilisateurs »). */
  text: string;
  /** Valeur seule, pour le bilan (« +15 % »). */
  value: string;
  /** Bonne nouvelle pour le joueur ? */
  good: boolean;
  /** Le chiffre monte (▲) ou descend (▼). */
  up: boolean;
  /** Ampleur entre 0 et 1, pour la longueur de la barre du bilan. */
  strength: number;
}

/** Ampleur qui remplit toute la barre du bilan : ±40 %, ±8 points de hype, ±1,5 de stabilité. */
const FULL_BAR = { percent: 40, hype: 8, stability: 1.5 };

/**
 * Effets d'un profil, en clair : « +15 % » pour un multiplicateur ; pour la hype, le niveau de
 * fond gagné ; pour la stabilité, les points gagnés par sprint.
 */
function useEffects(): (profile: Partial<ProjectProfile>) => Effect[] {
  const { t } = useTranslation();
  const signed = (value: number) => `${value > 0 ? '+' : '−'}${Math.abs(value)}`;
  const effect = (lever: Lever, value: string, good: boolean, up: boolean, strength: number) => ({
    lever,
    text: t(`project.levers.${lever}`, { value }),
    value,
    good,
    up,
    strength: Math.min(1, strength),
  });
  return (profile) =>
    LEVERS.flatMap((lever): Effect[] => {
      const value = profile[lever];
      if (value === undefined) return [];
      if (lever === 'hypePerDay' || lever === 'stabilityPerDay') {
        const hype = lever === 'hypePerDay';
        const points = hype
          ? Math.round(value / BALANCE.hype.dailyReversion)
          : Math.round(value * DAYS_PER_SPRINT * 10) / 10;
        if (points === 0) return [];
        const full = hype ? FULL_BAR.hype : FULL_BAR.stability;
        return [effect(lever, signed(points), points > 0, points > 0, Math.abs(points) / full)];
      }
      const percent = Math.round((value - 1) * 100);
      if (percent === 0) return [];
      const good = LOWER_IS_BETTER.has(lever) ? percent < 0 : percent > 0;
      return [
        effect(
          lever,
          `${signed(percent)} %`,
          good,
          percent > 0,
          Math.abs(percent) / FULL_BAR.percent,
        ),
      ];
    });
}

/** Effets d'un modèle économique, comparés au freemium (le modèle de référence). */
function pricingDelta(model: PricingModel): Partial<ProjectProfile> {
  const info = PRICING_MODEL_INFO[model];
  return { growth: info.acquisition, churn: info.churn, arpu: info.arpu };
}

/** Effets d'une carte : une pastille par levier, verte ou rouge, avec le sens du chiffre. */
function EffectList({ effects, empty }: { effects: readonly Effect[]; empty?: string }) {
  if (effects.length === 0) return empty ? <p className="project-neutral">{empty}</p> : null;
  return (
    <ul className="project-effects">
      {effects.map((effect) => (
        <li key={effect.lever} className={effect.good ? 'good' : 'bad'}>
          <span aria-hidden="true">{effect.up ? '▲' : '▼'}</span> {effect.text}
        </li>
      ))}
    </ul>
  );
}

/**
 * Bilan du projet : une barre par levier, qui part du centre vers la droite (bonne nouvelle) ou
 * vers la gauche (mauvaise), plus longue quand l'effet est fort.
 */
function Balance({ effects }: { effects: readonly Effect[] }) {
  const { t } = useTranslation();
  if (effects.length === 0) return <p className="project-neutral">{t('project.neutral')}</p>;
  return (
    <ul className="project-balance">
      {effects.map((effect) => (
        <li key={effect.lever} className={effect.good ? 'good' : 'bad'}>
          <span className="project-balance-label">{t(`project.leverNames.${effect.lever}`)}</span>
          <span className="project-balance-track" aria-hidden="true">
            <span
              className="project-balance-bar"
              style={{ width: `${Math.max(8, effect.strength * 50)}%` }}
            />
          </span>
          <span className="project-balance-value">{effect.value}</span>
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
  const type = randomOf(PROJECT_TYPES, DEFAULT_PROJECT.type);
  const variantId = (list: readonly { id: string }[]) => randomOf(list, { id: '' }).id;
  return {
    type,
    focus: variantId(PROJECT_FOCUSES[type]),
    channel: variantId(PROJECT_CHANNELS[type]),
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

/** Mots ajoutés aux idées de nom selon le produit (« NimbusBit Games », « AgilLab AI »). */
const NAME_SUFFIXES: Record<ProjectType, readonly string[]> = {
  app: ['App', 'Go', 'Mobile'],
  game: ['Games', 'Studio', 'Interactive'],
  web: ['Hub', 'Online', 'Web'],
  saas: ['Cloud', 'HQ', 'Suite'],
  ai: ['AI', 'Labs', 'Intelligence'],
};

/** Trois idées de nom qui sonnent comme le produit choisi (une sur deux garde le nom seul). */
function nameIdeas(type: ProjectType): string[] {
  const suffixes = NAME_SUFFIXES[type];
  return [0, 1, 2].map((index) => {
    const base = randomName();
    const suffix = suffixes[(index + Math.floor(Math.random() * 3)) % suffixes.length];
    return index === 2 || !suffix ? base : `${base} ${suffix}`.slice(0, COMPANY_NAME_MAX);
  });
}

/** Une option d'une étape : icône, nom, phrase d'accroche et effets. */
interface Choice<T extends string> {
  value: T;
  icon: string;
  name: string;
  pitch: string;
  effects: Effect[];
  /** Choix conseillé pour le produit choisi (une étoile sur la carte). */
  recommended?: boolean;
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
            {choice.recommended && (
              <span className="project-card-advice" title={t('project.recommendedHint')}>
                ★ {t('project.recommended')}
              </span>
            )}
            <span className="project-card-check" aria-hidden="true">
              ✓
            </span>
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
  'focus',
  'channel',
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
  const [ideas, setIdeas] = useState(() => nameIdeas(DEFAULT_PROJECT.type));
  const [step, setStep] = useState(0);
  /** Étape la plus loin atteinte : les étapes déjà vues montrent l'icône du choix fait. */
  const [reached, setReached] = useState(0);
  /** Bilan déplié (petits écrans ; il est toujours visible sur grand écran). */
  const [sheetOpen, setSheetOpen] = useState(false);
  const effects = useEffects();
  const current: Step = STEPS[step] ?? 'type';
  const last = step === STEPS.length - 1;
  const goTo = (index: number) => {
    setStep(index);
    setReached((value) => Math.max(value, index));
    // Nouvelle étape : on remonte en haut de l'assistant, et la pastille de l'étape reste visible
    // dans la rangée qui défile sur mobile.
    requestAnimationFrame(() =>
      document
        .querySelector(`[data-testid="project-step-${STEPS[index] ?? 'type'}"]`)
        ?.scrollIntoView?.({ block: 'nearest', inline: 'center' }),
    );
  };
  const set =
    <K extends keyof Project>(key: K) =>
    (value: Project[K]) => {
      if (key === 'type' && value !== project.type) setIdeas(nameIdeas(value as ProjectType));
      setProject(
        key === 'type' && value !== project.type
          ? // Un autre produit : ses deux choix propres repartent de la référence.
            {
              ...project,
              type: value as Project['type'],
              ...defaultVariants(value as Project['type']),
            }
          : { ...project, [key]: value },
      );
    };
  /** Texte d'une clé calculée (les ids des choix propres au produit sont de simples chaînes). */
  const text = (key: string): string => t(key as never);
  const advice = PROJECT_RECOMMENDED[project.type];
  /** Titre, sous-titre et nom court d'une étape (les étapes du produit changent avec lui). */
  const stepText = (id: Step, field: 'short' | 'title' | 'hint') =>
    id === 'focus' || id === 'channel'
      ? t(`project.steps.${id}.${project.type}.${field}`)
      : id === 'type' || field === 'short'
        ? t(`project.steps.${id}.${field}`)
        : t(`project.stepsByType.${project.type}.${id}.${field}`);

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
      pitch: t(`project.themeByType.${project.type}.${value}`),
      effects: effects(PROJECT_THEME_EFFECTS[value]),
    })),
    focus: PROJECT_FOCUSES[project.type].map((variant) => ({
      value: variant.id,
      icon: PROJECT_FOCUS_ICONS[project.type][variant.id] ?? '',
      name: text(`project.focuses.${project.type}.${variant.id}.name`),
      pitch: text(`project.focuses.${project.type}.${variant.id}.pitch`),
      effects: effects(variant.effects),
    })),
    channel: PROJECT_CHANNELS[project.type].map((variant) => ({
      value: variant.id,
      icon: PROJECT_CHANNEL_ICONS[project.type][variant.id] ?? '',
      name: text(`project.channels.${project.type}.${variant.id}.name`),
      pitch: text(`project.channels.${project.type}.${variant.id}.pitch`),
      effects: effects(variant.effects),
    })),
    audience: PROJECT_AUDIENCES.map((value) => ({
      value,
      icon: PROJECT_AUDIENCE_ICONS[value],
      name: t(`project.audienceByType.${project.type}.${value}.name`),
      pitch: t(`project.audienceByType.${project.type}.${value}.pitch`),
      effects: effects(PROJECT_AUDIENCE_EFFECTS[value]),
      recommended: value === advice.audience,
    })),
    pricing: PRICING_MODELS.map((value) => ({
      value,
      icon: PRICING_MODEL_INFO[value].icon,
      name: t(`project.pricingByType.${project.type}.${value}.name`),
      pitch: t(`project.pricingByType.${project.type}.${value}.pitch`),
      effects: effects(pricingDelta(value)),
      recommended: value === advice.pricing,
    })),
    strategy: PROJECT_STRATEGIES.map((value) => ({
      value,
      icon: PROJECT_STRATEGY_ICONS[value],
      name: t(`project.strategyByType.${project.type}.${value}.name`),
      pitch: t(`project.strategyByType.${project.type}.${value}.pitch`),
      effects: effects(PROJECT_STRATEGY_EFFECTS[value]),
    })),
    stack: PROJECT_STACKS.map((value) => ({
      value,
      icon: PROJECT_STACK_ICONS[value],
      name: t(`project.stackByType.${project.type}.${value}.name`),
      pitch: t(`project.stackByType.${project.type}.${value}.pitch`),
      effects: effects(PROJECT_STACK_EFFECTS[value]),
      recommended: value === advice.stack,
    })),
    firstHire: PROJECT_FIRST_HIRES.map((value) => ({
      value,
      icon: PROJECT_FIRST_HIRE_ICONS[value],
      name: value === 'random' ? t('project.firstHireRandom.name') : t(`roles.${value}`),
      pitch:
        value === 'random'
          ? t('project.firstHireRandom.pitch')
          : t(`project.firstHireByType.${project.type}.${value}`),
      effects: [],
      recommended: value === advice.firstHire,
    })),
  };

  /** Le choix fait à chaque étape (icône et nom), pour la barre d'étapes et la fiche. */
  const picked = (key: Exclude<Step, 'name'>) =>
    (choices[key] as readonly Choice<string>[]).find((c) => c.value === project[key]);
  const CHOICE_STEPS = STEPS.filter((id): id is Exclude<Step, 'name'> => id !== 'name');
  const stepIcon = (id: Step) => (id === 'name' ? '🏷️' : (picked(id)?.icon ?? ''));

  const total = effects(projectProfile(project));
  const good = total.filter((effect) => effect.good).length;
  const pricingEffects = effects(pricingDelta(project.pricing));
  const displayName = name.trim() || t('project.unnamed');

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
          <span className="project-name-count" aria-hidden="true">
            {name.length}/{COMPANY_NAME_MAX}
          </span>
        </div>
        <div className="project-name-ideas">
          <span>{t('project.nameIdeas')}</span>
          {ideas.map((idea) => (
            <button key={idea} type="button" onClick={() => setName(idea)}>
              {idea}
            </button>
          ))}
          <button
            type="button"
            className="project-name-reroll"
            onClick={() => setIdeas(nameIdeas(project.type))}
            aria-label={t('project.nameRandom')}
            title={t('project.nameRandom')}
          >
            🎲
          </button>
        </div>
        <small className="hint">{t('project.nameHint')}</small>
      </div>
    );
  } else {
    const key = current;
    body = (
      <ChoiceGrid
        label={stepText(key, 'title')}
        choices={choices[key] as readonly Choice<Project[typeof key]>[]}
        value={project[key]}
        onPick={set(key) as (value: Project[typeof key]) => void}
        compact={key === 'theme' || key === 'firstHire'}
      />
    );
  }

  return (
    <div className="project-page">
      <div className="project-progress">
        <ol className="project-steps" aria-label={t('project.stepsLabel')}>
          {STEPS.map((id, index) => {
            const seen = index <= reached;
            return (
              <li key={id}>
                <button
                  type="button"
                  className={`${index === step ? 'current' : ''} ${seen ? 'seen' : ''}`}
                  aria-current={index === step ? 'step' : undefined}
                  aria-label={stepText(id, 'short')}
                  title={stepText(id, 'short')}
                  onClick={() => goTo(index)}
                  data-testid={`project-step-${id}`}
                >
                  <span className="project-step-number" aria-hidden="true">
                    {seen && index !== step ? stepIcon(id) : index + 1}
                  </span>
                  <span className="project-step-label" aria-hidden="true">
                    {stepText(id, 'short')}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="project-bar" aria-hidden="true">
          <span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
      </div>

      <div className="project-layout">
        <section className="project-step" aria-labelledby="project-step-title">
          <header className="project-step-head">
            <p className="project-step-count">
              {t('project.stepCount', { step: step + 1, total: STEPS.length })}
            </p>
            <h2 id="project-step-title">{stepText(current, 'title')}</h2>
            <p className="hint">{stepText(current, 'hint')}</p>
          </header>
          {body}
          <nav className="project-nav">
            <button type="button" disabled={step === 0} onClick={() => goTo(step - 1)}>
              ← <span className="project-nav-text">{t('project.previous')}</span>
            </button>
            <span className="project-nav-count" aria-hidden="true">
              {step + 1}/{STEPS.length}
            </span>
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
                onClick={() => goTo(step + 1)}
                data-testid="project-next"
              >
                {t('project.next')} →
              </button>
            )}
          </nav>
        </section>

        <aside
          className={`project-sheet ${sheetOpen ? 'open' : ''}`}
          aria-labelledby="project-sheet-title"
        >
          <div className="project-id">
            <span className="project-id-icon" aria-hidden="true">
              {PROJECT_TYPE_ICONS[project.type]}
            </span>
            <div className="project-id-text">
              <h2 id="project-sheet-title">{displayName}</h2>
              <p>
                {picked('type')?.name} · {picked('focus')?.name} · {picked('theme')?.name}
              </p>
            </div>
            <button
              type="button"
              className="project-sheet-toggle"
              aria-expanded={sheetOpen}
              aria-controls="project-sheet-body"
              onClick={() => setSheetOpen(!sheetOpen)}
            >
              <span className="good">▲{good}</span>{' '}
              <span className="bad">▼{total.length - good}</span>{' '}
              <span aria-hidden="true">{sheetOpen ? '▴' : '▾'}</span>
              <span className="visually-hidden">
                {t(sheetOpen ? 'project.hideBalance' : 'project.showBalance')}
              </span>
            </button>
          </div>

          <div className="project-sheet-body" id="project-sheet-body">
            <p className="project-sheet-mode">
              {MODE_ICONS[mode]} {t('project.modeLine', { mode: t(`modes.${mode}.name`) })}
            </p>
            <ul className="project-tags">
              {CHOICE_STEPS.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    className={id === current ? 'current' : ''}
                    onClick={() => goTo(STEPS.indexOf(id))}
                    title={stepText(id, 'short')}
                  >
                    <span aria-hidden="true">{picked(id)?.icon}</span>
                    {picked(id)?.name}
                  </button>
                </li>
              ))}
            </ul>
            <h3>
              {t('project.sheetEffects')}{' '}
              <small>{t('project.balanceSummary', { good, bad: total.length - good })}</small>
            </h3>
            <Balance effects={total} />
            {pricingEffects.length > 0 && (
              <p className="hint project-sheet-note">
                {t('project.pricingNote', {
                  model: localized(PRICING_MODEL_INFO[project.pricing].name, i18n.language),
                })}
              </p>
            )}
          </div>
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
              ▶ {t('project.startNow')}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
