import { Deadline } from './deadlines';

/** Identifiant stable : réexporter met à jour les événements au lieu de les dupliquer. */
function uid(d: Deadline) {
  let h = 5381;
  for (const ch of `${d.target}|${d.title}|${d.reminderTitle}`) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return `myphdjourney-${h.toString(36)}@myphdjourney.app`;
}

/** Pliage RFC 5545 : au plus 75 octets par ligne, suite précédée d’une espace (sans couper un caractère UTF-8). */
function fold(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = '';
  for (const ch of line) {
    const limit = out.length ? 74 : 75;
    if (enc.encode(cur + ch).length > limit) { out.push(cur); cur = ch; } else cur += ch;
  }
  out.push(cur);
  return out.join('\r\n ');
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
const compact = (d: string) => d.replace(/-/g, '');
const nextDay = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day + 1)).toISOString().slice(0, 10).replace(/-/g, '');
};

/** Fichier iCalendar (RFC 5545) : un événement « journée entière » par échéance, avec alarme la veille. */
export function buildIcs(items: Deadline[]): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MyPhDJourney//Echeances//FR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:My PhD Journey'];
  items.forEach((d) => {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid(d)}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(d.date)}`,
      `DTEND;VALUE=DATE:${nextDay(d.date)}`,
      `SUMMARY:${esc(d.title)}`,
      `DESCRIPTION:${esc(d.context)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(d.title)}`, 'TRIGGER:-P1D', 'END:VALARM',
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

