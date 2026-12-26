import { tr } from './i18n';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Deadline } from './deadlines';

// Sur le web, les notifications n’existent pas : on n’installe rien (évite les avertissements).
if (Platform.OS !== 'web') Notifications.setNotificationHandler({
  // La fin d’une séance de focus est déjà célébrée à l’écran quand l’app est ouverte.
  handleNotification: async (n) => ({
    shouldShowBanner: n.request.content.data?.kind !== 'focus',
    shouldShowList: n.request.content.data?.kind !== 'focus',
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Vérifie l’autorisation ; ne la demande que si `ask` (à un moment où l’utilisateur comprend pourquoi). */
export async function ensurePermission(ask = false): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  // Android 13+ : sans canal, la demande d’autorisation ne s’affiche pas et les rappels n’ont pas de catégorie.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', { name: 'Rappels de thèse', importance: Notifications.AndroidImportance.DEFAULT }).catch(() => {});
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!ask || !current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** Date locale à 9 h, `daysBefore` jours avant l’échéance AAAA-MM-JJ. */
function at9(date: string, daysBefore: number) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d - daysBefore, 9, 0, 0);
}

/** Supprime tous les rappels (déconnexion, suppression du compte). */
export function cancelReminders() {
  // Passe par la même file : une reprogrammation en cours ne peut pas recréer des rappels après coup.
  queue = queue.then(async () => {
    lastSignature = '';
    if (Platform.OS !== 'web') await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
  });
  return queue;
}

/** Prévient de la fin d’une séance de focus si l’app est en arrière-plan ; renvoie l’identifiant à annuler. */
export async function scheduleFocusEnd(at: Date, minutes: number): Promise<string | null> {
  if (Platform.OS === 'web' || !(await ensurePermission(true))) return null;
  return Notifications.scheduleNotificationAsync({
    content: { title: tr('Séance de focus terminée'), body: tr(`${minutes} minutes de travail concentré. Fais une vraie pause.`), data: { kind: 'focus' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
  }).catch(() => null);
}
export async function cancelFocusEnd(id: string | null) {
  if (id && Platform.OS !== 'web') await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
}

let lastSignature = '';
let queue: Promise<void> = Promise.resolve();

/** Reprogramme tous les rappels locaux à partir de la liste unique des échéances. */
export function rescheduleReminders(deadlines: Deadline[]) {
  // Une seule reprogrammation à la fois : deux passes entremêlées créeraient des rappels en double.
  queue = queue.then(() => doReschedule(deadlines)).catch(() => { lastSignature = ''; });
  return queue;
}
async function doReschedule(deadlines: Deadline[]) {
  if (!(await ensurePermission())) return;
  const plan = buildPlan(deadlines);
  // Rien n’a changé depuis la dernière programmation : on évite d’annuler et de reprogrammer 60 rappels.
  const signature = plan.map((i) => `${i.date.getTime()}|${i.title}|${i.body}`).join('\n');
  if (signature === lastSignature) return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(scheduled.filter((n) => n.content.data?.kind !== 'focus').map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
  for (const i of plan) {
    await Notifications.scheduleNotificationAsync({
      content: { title: tr(i.title), body: tr(i.body) },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: i.date },
    });
  }
  lastSignature = signature;
}

function buildPlan(deadlines: Deadline[]) {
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
  const upcoming = items.filter((i) => Number.isFinite(i.date.getTime()) && i.date.getTime() > now).sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 60);
  return upcoming;
}
