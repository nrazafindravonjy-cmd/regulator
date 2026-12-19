import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Deadline } from './deadlines';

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

/** Reprogramme tous les rappels locaux à partir de la liste unique des échéances. */
export async function rescheduleReminders(deadlines: Deadline[]) {
  if (!(await ensurePermission())) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const now = Date.now();
  const items: { title: string; body: string; date: Date }[] = [];
  for (const d of deadlines) {
    for (const n of d.remind) {
      items.push({ title: n === 0 ? `${d.reminderTitle} : aujourd’hui` : `${d.reminderTitle} : dans ${n} jour${n > 1 ? 's' : ''}`, body: d.title, date: at9(d.date, n) });
    }
  }
  // Invitation au bilan, le dernier jour de chacun des deux prochains mois.
  for (const k of [0, 1]) {
    const t = new Date(); const last = new Date(t.getFullYear(), t.getMonth() + k + 1, 0, 18, 0, 0);
    items.push({ title: 'Ton bilan du mois t’attend', body: 'Trois questions pour prendre du recul sur ce mois de thèse.', date: last });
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
