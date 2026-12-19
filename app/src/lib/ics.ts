import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { Deadline } from './deadlines';
import { dayKey } from './ritual';

/** Identifiant stable : réexporter met à jour les événements au lieu de les dupliquer. */
function uid(d: Deadline) {
  let h = 5381;
  for (const ch of `${d.target}|${d.title}|${d.reminderTitle}`) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return `thesard-${h.toString(36)}@thesard.app`;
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
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Thesard//Echeances//FR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Thésard'];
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
  return lines.join('\r\n');
}

/** Exporte les échéances à venir vers l’agenda du téléphone (Google Agenda, Apple Calendrier…). */
export async function exportCalendar(all: Deadline[]): Promise<string | null> {
  const today = dayKey();
  const items = all.filter((d) => d.date >= today);
  if (!items.length) return 'Aucune échéance à venir à exporter.';
  const ics = buildIcs(items);
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'thesard-echeances.ics'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return null;
  }
  const file = new File(Paths.cache, 'thesard-echeances.ics');
  if (file.exists) file.delete();
  file.create();
  file.write(ics);
  if (!(await Sharing.isAvailableAsync())) return 'Le partage de fichiers n’est pas disponible sur cet appareil.';
  await Sharing.shareAsync(file.uri, { mimeType: 'text/calendar', UTI: 'com.apple.ical.ics', dialogTitle: 'Ajouter à mon agenda' });
  return null;
}
