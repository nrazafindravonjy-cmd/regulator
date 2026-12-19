import { Application, Contact, Meeting, Profile, Publication, Step } from './types';

export type Deadline = {
  date: string;
  title: string;
  context: string;
  target: string;
  /** Jours avant l’échéance où un rappel est envoyé. */
  remind: number[];
  reminderTitle: string;
};

const addDays = (date: string, n: number) => {
  const [y, m, d] = date.split('-').map(Number);
  const r = new Date(Date.UTC(y, m - 1, d + n));
  return r.toISOString().slice(0, 10);
};

export function followUpDate(c: Contact) {
  return c.followUpDays && c.lastContact ? addDays(c.lastContact, c.followUpDays) : null;
}

/** Toutes les échéances de l’app, réunies en une seule liste triée. */
export function collectDeadlines(input: {
  steps: Step[]; applications: Application[]; meetings: Meeting[]; publications: Publication[]; contacts: Contact[]; profile: Profile | null;
}): Deadline[] {
  const out: Deadline[] = [];
  for (const s of input.steps.filter((s) => !s.hidden)) {
    if (s.dueDate && s.status !== 'done') out.push({ date: s.dueDate, title: s.title, context: 'Étape', target: `/step/${s.id}`, remind: [7, 1, 0], reminderTitle: 'Échéance d’étape' });
    for (const t of s.tasks) if (t.dueDate && !t.done) out.push({ date: t.dueDate, title: t.title, context: s.title, target: `/step/${s.id}`, remind: [1, 0], reminderTitle: 'Tâche à faire' });
  }
  for (const a of input.applications) {
    if (a.deadline && (a.status === 'a_preparer' || a.status === 'en_cours'))
      out.push({ date: a.deadline, title: a.name || 'Candidature', context: 'Date limite de candidature', target: `/candidature/${a.id}`, remind: [30, 14, 7, 2, 0], reminderTitle: 'Date limite de candidature' });
  }
  for (const m of input.meetings) {
    for (const a of m.actions) if (a.dueDate && !a.done)
      out.push({ date: a.dueDate, title: a.title, context: `Action décidée en réunion${m.with ? ` avec ${m.with}` : ''}`, target: `/reunion/${m.id}`, remind: [2, 0], reminderTitle: 'Action de réunion' });
  }
  for (const p of input.publications) {
    const open = p.status === 'idee' || p.status === 'redaction';
    const label = p.type === 'article' ? 'Article' : 'Conférence';
    if (p.deadline && open) out.push({ date: p.deadline, title: p.title || label, context: `${label} : date limite de soumission`, target: `/publication/${p.id}`, remind: [30, 7, 1], reminderTitle: 'Soumission à envoyer' });
    if (p.responseDate && (p.status === 'soumis' || p.status === 'revision' || (p.type === 'conference' && p.status === 'accepte')))
      out.push({ date: p.responseDate, title: p.title || label, context: p.type === 'conference' && p.status === 'accepte' ? 'Date de la conférence' : `${label} : réponse attendue`, target: `/publication/${p.id}`, remind: [7, 0], reminderTitle: p.status === 'accepte' ? 'Conférence' : 'Réponse attendue' });
  }
  for (const c of input.contacts) {
    const f = followUpDate(c);
    if (f) out.push({ date: f, title: `Relancer ${c.name || 'ce contact'}`, context: c.role || 'Contact', target: `/contact/${c.id}`, remind: [0], reminderTitle: 'Contact à relancer' });
  }
  if (input.profile?.fundingEnd) out.push({ date: input.profile.fundingEnd, title: 'Fin du financement', context: 'Budget', target: '/budget', remind: [180, 90, 30, 7], reminderTitle: 'Financement' });
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

