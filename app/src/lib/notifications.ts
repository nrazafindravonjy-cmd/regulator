import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Application, Step } from './types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** Date locale à 9 h, `daysBefore` jours avant l’échéance AAAA-MM-JJ. */
function at9(date: string, daysBefore: number) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d - daysBefore, 9, 0, 0);
}

/** Reprogramme tous les rappels locaux : la veille et le jour de chaque échéance, plus une semaine avant pour les étapes. */
export async function rescheduleReminders(steps: Step[], applications: Application[] = []) {
  if (!(await ensurePermission())) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const now = Date.now();
  const items: { title: string; body: string; date: Date }[] = [];
  for (const s of steps) {
    if (s.hidden) continue;
    if (s.dueDate && s.status !== 'done') {
      for (const n of [7, 1, 0]) {
        items.push({
          title: n === 0 ? 'Échéance aujourd’hui' : `Échéance dans ${n} jour${n > 1 ? 's' : ''}`,
          body: s.title,
          date: at9(s.dueDate, n),
        });
      }
    }
    for (const t of s.tasks) {
      if (!t.dueDate || t.done) continue;
      for (const n of [1, 0]) {
        items.push({ title: n === 0 ? 'Tâche à faire aujourd’hui' : 'Tâche à faire demain', body: `${t.title} — ${s.title}`, date: at9(t.dueDate, n) });
      }
    }
  }
  for (const a of applications) {
    if (!a.deadline || a.status === 'soumise' || a.status === 'acceptee' || a.status === 'refusee') continue;
    for (const n of [30, 14, 7, 2, 0]) {
      items.push({
        title: n === 0 ? 'Date limite de candidature aujourd’hui' : `Candidature : date limite dans ${n} jours`,
        body: a.name,
        date: at9(a.deadline, n),
      });
    }
  }
  // iOS limite à 64 notifications programmées : on garde les plus proches.
  const upcoming = items.filter((i) => i.date.getTime() > now).sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 60);
  for (const i of upcoming) {
    await Notifications.scheduleNotificationAsync({
      content: { title: i.title, body: i.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: i.date },
    });
  }
}
