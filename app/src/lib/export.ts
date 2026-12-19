import { dayKey } from './ritual';
import { describeJourney } from '../content';
import { APPLICATION_STATUS, Application, JOURNAL_KINDS, JournalEntry, PHASES, Profile, Step } from './types';

const STATUS = { todo: 'À faire', in_progress: 'En cours', done: 'Terminé' } as const;
const fr = (d: string) => d.split('-').reverse().join('/');

/** Export complet du parcours en texte (Markdown), lisible partout. */
export function exportAll(profile: Profile, steps: Step[], journal: JournalEntry[], applications: Application[]): string {
  const out: string[] = [];
  out.push(`# ${profile.thesisTitle || 'Ma thèse'}`, '');
  out.push(`Parcours : ${describeJourney(profile)}`);
  if (profile.discipline) out.push(`Discipline : ${profile.discipline}`);
  if (profile.institution) out.push(`Établissement : ${profile.institution}`);
  if (profile.doctoralSchool) out.push(`École doctorale / programme : ${profile.doctoralSchool}`);
  if (profile.supervisor) out.push(`Direction : ${profile.supervisor}`);
  out.push(`Début : ${fr(profile.startDate)}`, `Exporté le ${new Date().toLocaleDateString('fr-FR')}`, '');
  const active = steps.filter((s) => !s.hidden);
  const tasks = active.flatMap((s) => s.tasks);
  out.push(`Avancement : ${tasks.filter((t) => t.done).length}/${tasks.length} tâches, ${active.filter((s) => s.status === 'done').length}/${active.length} étapes terminées.`, '');
  if (profile.generalRegulation) out.push('## Règlement de mon établissement', '', profile.generalRegulation, '');

  for (const ph of PHASES) {
    const list = active.filter((s) => s.phase === ph.id);
    if (!list.length) continue;
    out.push(`## ${ph.label}`, '');
    for (const s of list) {
      out.push(`### ${s.title} — ${STATUS[s.status]}${s.dueDate ? ` (échéance ${fr(s.dueDate)})` : ''}`);
      for (const t of s.tasks) out.push(`- [${t.done ? 'x' : ' '}] ${t.title}${t.dueDate ? ` (${fr(t.dueDate)})` : ''}`);
      if (s.regulationNotes) out.push('', `Règlement : ${s.regulationNotes}`);
      if (s.personalNotes) out.push('', `Notes : ${s.personalNotes}`);
      out.push('');
    }
  }
  if (applications.length) {
    out.push('## Candidatures', '');
    for (const a of applications) out.push(`- ${a.name} (${a.organization}) — ${APPLICATION_STATUS[a.status]}${a.deadline ? `, limite ${fr(a.deadline)}` : ''}`);
    out.push('');
  }
  out.push(exportJournal(journal));
  return out.join('\n');
}

/** Journal seul, éventuellement limité à une période (utile pour le rapport annuel). */
export function exportJournal(journal: JournalEntry[], since?: string): string {
  const list = journal.filter((e) => !since || e.date >= since).sort((a, b) => a.date.localeCompare(b.date));
  const out = [`## Journal${since ? ` depuis le ${fr(since)}` : ''}`, ''];
  for (const e of list) out.push(`### ${fr(e.date)} · ${JOURNAL_KINDS[e.kind]} · ${e.title || 'Sans titre'}`, '', e.body, '');
  if (!list.length) out.push('Aucune entrée.');
  return out.join('\n');
}

/** Bilan des 12 derniers mois : étapes et tâches terminées, échéances à venir, journal. */
export function exportYear(profile: Profile, steps: Step[], journal: JournalEntry[]): string {
  const d = new Date(); d.setFullYear(d.getFullYear() - 1);
  const since = dayKey(d);
  const active = steps.filter((s) => !s.hidden);
  const out = [`# Bilan annuel — ${profile.thesisTitle || 'Ma thèse'}`, '', `Période : du ${fr(since)} au ${new Date().toLocaleDateString('fr-FR')}`, ''];
  out.push('## Étapes terminées ou en cours', '');
  for (const s of active.filter((s) => s.status !== 'todo')) {
    out.push(`- ${s.title} — ${STATUS[s.status]} (${s.tasks.filter((t) => t.done).length}/${s.tasks.length} tâches)`);
  }
  out.push('', '## Prochaines échéances', '');
  const next = active.filter((s) => s.dueDate && s.status !== 'done').sort((a, b) => a.dueDate!.localeCompare(b.dueDate!)).slice(0, 10);
  for (const s of next) out.push(`- ${fr(s.dueDate!)} : ${s.title}`);
  out.push('', exportJournal(journal, since));
  return out.join('\n');
}
