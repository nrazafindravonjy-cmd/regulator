import { Country, JourneyConfig, Phase, PHASES, Step, StepTemplate, TaskTemplate } from '../lib/types';
import { newId } from '../lib/id';
import { COMMON_STEPS as BASE_STEPS } from './common';
import { SITUATION_STEPS } from './situations';

const COMMON_STEPS = [...BASE_STEPS, ...SITUATION_STEPS];
import { FRANCE } from './france';
import { CANADA } from './canada';
import { MADAGASCAR } from './madagascar';
import { cotutelleSteps, transfertSteps } from './mobility';
import { TASK_DETAILS } from './taskDetails';

/** À incrémenter à chaque enrichissement du contenu : les parcours existants sont alors complétés. */
export const CONTENT_VERSION = 4;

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
    if (k in MOBILITY_RANK) return MOBILITY_RANK[k];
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

/** Position des étapes de cotutelle et de transfert dans leur phase (0 = début, 1 = fin). */
const MOBILITY_RANK: Record<string, number> = {
  'tr-decision': -1, 'tr-dossier': -0.9, 'tr-cloture': -1,
  'cot-montage': 0.06, 'cot-convention': 0.07, 'cot-double-inscription': 0.2,
  'cot-coordination': 0.21, 'cot-mobilite': 0.4, 'cot-soutenance': -1,
};

const byOrder = (order: string[]) => (x: StepTemplate, y: StepTemplate) => {
  const i = order.indexOf(x.key), j = order.indexOf(y.key);
  return (i < 0 ? 1e9 : i) - (j < 0 ? 1e9 : j);
};

/** Durée de référence (mois) par pays, utilisée pour les échéances suggérées. */
const DURATION: Record<Country, number> = { FR: 36, MG: 36, CA: 60 };

/** Moment indicatif de chaque étape, en fraction de la durée totale (négatif = avant le début). */
const TIMING: Record<string, number> = {
  sujet: -0.17, encadrement: -0.14, 'dossier-bourse': -0.12, 'fr-financement': -0.1, 'ca-admission': -0.2, 'ca-financement': -0.1,
  'mg-admission': -0.08, 'mg-financement': -0.06, 'fr-inscription': 0, 'cot-montage': -0.1, 'cot-double-inscription': 0,
  'tr-decision': -0.1, 'tr-dossier': -0.05, 'tr-cloture': 0,
  environnement: 0.03, 'relation-encadrement': 0.05, 'cot-coordination': 0.06, planification: 0.1, 'ca-cours': 0.2, 'ca-comite': 0.15,
  'gestion-donnees': 0.17, 'cot-convention': 0.2, 'etat-art': 0.25, 'cot-mobilite': 0.25, methodologie: 0.33, integrite: 0.33,
  'ca-examen-synthese': 0.35, 'ca-proposition': 0.4, ethique: 0.36, 'financement-terrain': 0.36, collecte: 0.6, analyse: 0.78,
  conferences: 0.66, publications: 0.8, competences: 0.9, 'fr-formations': 0.9, 'plan-manuscrit': 0.72, ecriture: 0.88, revision: 0.93,
  'fr-procedure-soutenance': 0.93, 'mg-procedure-soutenance': 0.9, 'ca-soutenance': 0.93, 'cot-soutenance': 0.92,
  antiplagiat: 0.91, 'apres-these': 0.75, 'preparation-oral': 0.97, 'jour-j': 1, 'fr-apres-soutenance': 1.08, 'ca-depot-final': 1.06, 'mg-depot-final': 1.06,
};

/** Étapes qui reviennent chaque année (suivi, réinscription). */
const ANNUAL = new Set(['suivi-annuel', 'fr-csi', 'mg-seminaires']);

function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const r = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth() + 1, 0)).getUTCDate();
  r.setUTCDate(Math.min(d, last));
  return r.toISOString().slice(0, 10);
}

function durationOf(cfg: JourneyConfig) {
  const b = cfg.mode && cfg.mode !== 'simple' && cfg.partnerCountry ? DURATION[cfg.partnerCountry] : 0;
  return Math.max(DURATION[cfg.country], b);
}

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
    tasks: t.tasks.map((k) => ({ id: newId(), title: k.title, details: k.details ?? TASK_DETAILS[`${t.key.replace(/-y\d+$/, '')}|${k.key}`] ?? '', done: false, dueDate: null, custom: false })),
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
    .flatMap(({ t }) => {
      if (!ANNUAL.has(t.key)) return [t];
      // Une occurrence par réinscription (au moins une).
      const years = Math.max(1, Math.round(durationOf(cfg) / 12) - 1);
      return Array.from({ length: years }, (_, i) =>
        i === 0 ? { ...t, title: `${t.title} — année 1` } : { ...t, key: `${t.key}-y${i + 1}`, title: `${t.title} — année ${i + 1}` },
      );
    })
    .map((t, order) => {
      const step = toStep(t, order);
      if (cfg.startDate && /^\d{4}-\d{2}-\d{2}$/.test(cfg.startDate)) {
        const annual = /-y(\d+)$/.exec(t.key);
        const base = t.key.replace(/-y\d+$/, '');
        if (ANNUAL.has(base)) step.suggestedDate = addMonths(cfg.startDate, 12 * (annual ? Number(annual[1]) : 1) - 1);
        else if (TIMING[base] !== undefined) step.suggestedDate = addMonths(cfg.startDate, Math.round(TIMING[base] * durationOf(cfg)));
      }
      return step;
    });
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
    let touched = cur.order !== f.order || (cur.suggestedDate ?? null) !== (f.suggestedDate ?? null);
    const tasks = cur.tasks.map((t) => {
      if (t.details || t.custom) return t;
      const ref = f.tasks.find((x) => x.title === t.title);
      if (!ref?.details) return t;
      touched = true;
      return { ...t, details: ref.details };
    });
    if (touched) changed.push({ ...cur, order: f.order, suggestedDate: f.suggestedDate ?? null, tasks });
  }
  return changed;
}
