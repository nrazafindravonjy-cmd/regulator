import { Deadline } from './deadlines';
import { buildIcs } from './icsFormat';
import { dayKey } from './ritual';
import { shareTextFile } from './shareFile';

/** Exporte les échéances à venir vers l’agenda du téléphone (Google Agenda, Apple Calendrier…). */
export async function exportCalendar(all: Deadline[]): Promise<string | null> {
  const today = dayKey();
  const items = all.filter((d) => d.date >= today);
  if (!items.length) return 'Aucune échéance à venir à exporter.';
  const ics = buildIcs(items);
  return shareTextFile('myphdjourney-echeances.ics', ics, 'text/calendar', 'com.apple.ical.ics');
}
