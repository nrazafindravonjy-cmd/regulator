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
  'Une tâche à la fois : c’est comme ça qu’une thèse s’écrit.',
  'Avancer un peu chaque jour vaut mieux qu’un grand effort rare.',
  'Ce que tu fais aujourd’hui, ton toi de la soutenance te remerciera.',
  'Note ce que tu as appris, même si la journée semble vide.',
  'Les blocages font partie du chemin : écris-les dans le journal.',
  'Une séance de focus courte suffit pour relancer la machine.',
  'Relis ta question de recherche : elle guide chaque choix.',
];
export const dailyMessage = () => MESSAGES[Math.floor(Date.now() / 86400000) % MESSAGES.length];
