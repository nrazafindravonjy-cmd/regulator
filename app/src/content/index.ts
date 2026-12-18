import { Country, JourneyConfig, Phase, PHASES, Step, StepTemplate, TaskTemplate } from '../lib/types';
import { newId } from '../lib/id';
import { COMMON_STEPS } from './common';
import { FRANCE } from './france';
import { CANADA } from './canada';
import { MADAGASCAR } from './madagascar';
import { cotutelleSteps, transfertSteps } from './mobility';
import { TASK_DETAILS } from './taskDetails';

/** À incrémenter à chaque enrichissement du contenu : les parcours existants sont alors complétés. */
export const CONTENT_VERSION = 2;

export type StepOverride = {
  detailsAppend?: string;
  tasksAppend?: TaskTemplate[];
  tipsAppend?: string[];
  resourcesAppend?: string[];
};

export type CountryPack = {
  country: Country;
  label: string;
  intro: string;
  steps: StepTemplate[];
  /** Ordre d’affichage des étapes (communes + propres au pays). */
  order: string[];
  exclude?: string[];
  overrides?: Record<string, StepOverride>;
};

export const COUNTRY_PACKS: Record<Country, CountryPack> = { FR: FRANCE, CA: CANADA, MG: MADAGASCAR };

const LABEL = (c: Country) => COUNTRY_PACKS[c].label;

function applyOverride(base: StepTemplate, o: StepOverride | undefined, prefix: string): StepTemplate {
  if (!o) return base;
  return {
    ...base,
    details: o.detailsAppend ? `${base.details}\n\n${prefix}${o.detailsAppend}` : base.details,
    tasks: [...base.tasks, ...(o.tasksAppend ?? [])],
    tips: [...(base.tips ?? []), ...(o.tipsAppend ?? [])],
    resources: [...(base.resources ?? []), ...(o.resourcesAppend ?? [])],
  };
}

export function describeJourney(cfg: JourneyConfig): string {
  const mode = cfg.mode ?? 'simple';
  if (mode === 'simple' || !cfg.partnerCountry) return LABEL(cfg.country);
  if (mode === 'cotutelle') return `Cotutelle ${LABEL(cfg.country)} – ${LABEL(cfg.partnerCountry)}`;
  return `Transfert ${LABEL(cfg.country)} → ${LABEL(cfg.partnerCountry)}`;
}

/** Assemble le parcours de référence : un pays, une cotutelle ou un transfert. */
export function templateFor(cfg: JourneyConfig): StepTemplate[] {
  const mode = cfg.mode ?? 'simple';
  const a = COUNTRY_PACKS[cfg.country];
  const b = cfg.partnerCountry && cfg.partnerCountry !== cfg.country && mode !== 'simple' ? COUNTRY_PACKS[cfg.partnerCountry] : null;
  const common = new Map(COMMON_STEPS.map((s) => [s.key, s]));
  const commonKeys = new Set(common.keys());

  const fromPack = (pack: CountryPack, filter?: (s: StepTemplate) => boolean) => {
    const own = new Map(pack.steps.map((s) => [s.key, s]));
    const keys = [...pack.order, ...[...own.keys()].filter((k) => !pack.order.includes(k))];
    return keys
      .filter((k) => own.has(k) && !pack.exclude?.includes(k))
      .map((k) => own.get(k)!)
      .filter((s) => !filter || filter(s))
      .map((s) => (b ? { ...s, title: `${s.title} (${pack.label})` } : s));
  };

  // Étapes communes dans l’ordre du pays principal, puis étapes du pays partenaire non couvertes.
  const commonOrder = [...a.order.filter((k) => commonKeys.has(k)), ...(b?.order ?? []).filter((k) => commonKeys.has(k))];
  const excluded = new Set([...(a.exclude ?? []), ...(b ? b.exclude ?? [] : [])].filter((k) => !b || !(a.order.includes(k) || b.order.includes(k))));
  const commonSteps = [...new Set([...commonOrder, ...commonKeys])]
    .filter((k) => !excluded.has(k))
    .map((k) => {
      let st = common.get(k)!;
      st = applyOverride(st, a.overrides?.[k], b ? `${a.label} : ` : '');
      if (b) st = applyOverride(st, b.overrides?.[k], `${b.label} : `);
      return st;
    });

  if (!b) return [...commonSteps, ...fromPack(a)].sort(byOrder(a.order));

  // Rang de chaque étape = position relative dans l’ordre de chaque pays (la plus précoce l’emporte).
  // Les étapes de cotutelle ou de transfert passent en tête de leur phase.
  const rank = (k: string) => {
    if (k.startsWith('cot-') || k.startsWith('tr-')) return -1;
    if (mode === 'transfert' && a.steps.some((x) => x.key === k)) return -0.5; // étapes déjà vécues dans le pays de départ
    const r = [a, b].map((p) => p.order.indexOf(k) / p.order.length).filter((x) => x >= 0);
    return r.length ? Math.min(...r) : 2;
  };
  const list =
    mode === 'cotutelle'
      ? [...cotutelleSteps(a.country, b.country), ...commonSteps, ...fromPack(a), ...fromPack(b)]
      : // Transfert : étapes d’entrée du pays de départ (en général déjà faites), puis tout le parcours du pays d’arrivée.
        [...transfertSteps(a.country, b.country), ...fromPack(a, (s) => s.phase === 'preparation'), ...commonSteps, ...fromPack(b)];
  return list.map((t, i) => ({ t, i })).sort((x, y) => rank(x.t.key) - rank(y.t.key) || x.i - y.i).map(({ t }) => t);
}

const byOrder = (order: string[]) => (x: StepTemplate, y: StepTemplate) => {
  const i = order.indexOf(x.key), j = order.indexOf(y.key);
  return (i < 0 ? 1e9 : i) - (j < 0 ? 1e9 : j);
};

function toStep(t: StepTemplate, order: number): Step {
  return {
    id: `step-${t.key}`,
    templateKey: t.key,
    phase: t.phase,
    order,
    title: t.title,
    summary: t.summary,
    details: t.details,
    timing: t.timing ?? '',
    tasks: t.tasks.map((k) => ({ id: newId(), title: k.title, details: k.details ?? TASK_DETAILS[`${t.key}|${k.key}`] ?? '', done: false, dueDate: null, custom: false })),
    deliverables: t.deliverables ?? [],
    tips: t.tips ?? [],
    pitfalls: t.pitfalls ?? [],
    resources: t.resources ?? [],
    regulationNotes: '',
    personalNotes: '',
    status: 'todo',
    dueDate: null,
    hidden: false,
  };
}

/** Crée les étapes modifiables de l’utilisateur à partir du modèle, triées par phase. */
export function buildJourney(cfg: JourneyConfig): Step[] {
  const phaseRank = (p: Phase) => PHASES.findIndex((x) => x.id === p);
  return templateFor(cfg)
    .map((t, i) => ({ t, i }))
    .sort((x, y) => phaseRank(x.t.phase) - phaseRank(y.t.phase) || x.i - y.i)
    .map(({ t }, order) => toStep(t, order));
}

/**
 * Après un changement de configuration (ex. passage en cotutelle) : ajoute les étapes manquantes
 * et replace les étapes de modèle dans le nouvel ordre, sans toucher au contenu modifié par l’utilisateur.
 */
export function extendJourney(cfg: JourneyConfig, existing: Step[]): Step[] {
  const fresh = buildJourney(cfg);
  const byId = new Map(existing.map((s) => [s.id, s]));
  const changed: Step[] = [];
  for (const f of fresh) {
    const cur = byId.get(f.id);
    if (!cur) {
      changed.push(f);
      continue;
    }
    // Complète les détails des tâches de référence restés vides, sans toucher aux textes modifiés.
    let touched = cur.order !== f.order;
    const tasks = cur.tasks.map((t) => {
      if (t.details || t.custom) return t;
      const ref = f.tasks.find((x) => x.title === t.title);
      if (!ref?.details) return t;
      touched = true;
      return { ...t, details: ref.details };
    });
    if (touched) changed.push({ ...cur, order: f.order, tasks });
  }
  return changed;
}
