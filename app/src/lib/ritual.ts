/** Rituel quotidien : salutation et série de jours actifs. */
export const dayKey = (d = new Date()) => {
  const z = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};

export function streakOf(days: string[]): number {
  const set = new Set(days);
  const d = new Date();
  // La série reste valable si l’on n’a pas encore travaillé aujourd’hui.
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function greeting(name?: string) {
  const h = new Date().getHours();
  const word = h < 5 ? 'Bonne nuit' : h < 18 ? 'Bonjour' : 'Bonsoir';
  const first = name?.trim().split(/\s+/)[0];
  return first ? `${word}, ${first}` : word;
}

const MESSAGES = [
  'Une thèse avance une tâche à la fois.',
  'Avancer un peu chaque jour vaut mieux qu’un grand effort rare.',
  'Ton travail d’aujourd’hui prépare ta soutenance.',
  'Note ce que tu as appris, même si la journée semble vide.',
  'Écris tes blocages dans le journal.',
  'Une séance de focus courte suffit pour relancer la machine.',
  'Ta question de recherche guide chaque choix. Relis-la.',
];
export const dailyMessage = () => MESSAGES[Math.floor(Date.now() / 86400000) % MESSAGES.length];
