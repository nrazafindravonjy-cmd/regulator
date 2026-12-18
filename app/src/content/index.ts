import { Country, Phase, PHASES, Step, StepTemplate, TaskTemplate } from '../lib/types';
import { newId } from '../lib/id';
import { COMMON_STEPS } from './common';
import { FRANCE } from './france';
import { CANADA } from './canada';
import { MADAGASCAR } from './madagascar';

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

/** Assemble le parcours de référence d’un pays. */
export function templateFor(country: Country): StepTemplate[] {
  const pack = COUNTRY_PACKS[country];
  const all = new Map<string, StepTemplate>();
  for (const s of [...COMMON_STEPS, ...pack.steps]) all.set(s.key, s);
  const keys = [...pack.order, ...[...all.keys()].filter((k) => !pack.order.includes(k))];
  return keys
    .filter((k) => all.has(k) && !pack.exclude?.includes(k))
    .map((k) => {
      const base = all.get(k)!;
      const o = pack.overrides?.[k];
      if (!o) return base;
      return {
        ...base,
        details: o.detailsAppend ? `${base.details}\n\n${o.detailsAppend}` : base.details,
        tasks: [...base.tasks, ...(o.tasksAppend ?? [])],
        tips: [...(base.tips ?? []), ...(o.tipsAppend ?? [])],
        resources: [...(base.resources ?? []), ...(o.resourcesAppend ?? [])],
      };
    });
}

/** Crée les étapes modifiables de l’utilisateur à partir du modèle. */
export function buildJourney(country: Country): Step[] {
  const phaseRank = (p: Phase) => PHASES.findIndex((x) => x.id === p);
  return templateFor(country)
    .map((t, i) => ({ t, i }))
    .sort((a, b) => phaseRank(a.t.phase) - phaseRank(b.t.phase) || a.i - b.i)
    .map(({ t }, order) => ({
      id: `step-${t.key}`,
      templateKey: t.key,
      phase: t.phase,
      order,
      title: t.title,
      summary: t.summary,
      details: t.details,
      timing: t.timing ?? '',
      tasks: t.tasks.map((k) => ({ id: newId(), title: k.title, details: k.details ?? '', done: false, dueDate: null, custom: false })),
      deliverables: t.deliverables ?? [],
      tips: t.tips ?? [],
      pitfalls: t.pitfalls ?? [],
      resources: t.resources ?? [],
      regulationNotes: '',
      personalNotes: '',
      status: 'todo',
      dueDate: null,
      hidden: false,
    }));
}
