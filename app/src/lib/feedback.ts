import * as Haptics from 'expo-haptics';
import { AccessibilityInfo, Platform } from 'react-native';

/** Réglage système « Réduire les animations » : on le respecte partout (WCAG 2.3.3). */
export const motion = { reduced: false };
AccessibilityInfo.isReduceMotionEnabled().then((v) => { motion.reduced = v; }).catch(() => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => { motion.reduced = v; });

/** Retour haptique discret ; sans effet sur le web. */
export function haptic(kind: 'tap' | 'success' | 'warn' = 'tap') {
  if (Platform.OS === 'web') return;
  if (kind === 'tap') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  else Haptics.notificationAsync(kind === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
}

export type Celebration = { title: string; subtitle?: string; big?: boolean };
type Listener = (c: Celebration) => void;
const listeners = new Set<Listener>();

/** Déclenche l’animation de célébration affichée par-dessus l’app. */
export function celebrate(c: Celebration) {
  haptic('success');
  listeners.forEach((l) => l(c));
}

export function onCelebrate(l: Listener) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

/** L’animation native n’existe pas sur le web : on l’y désactive pour éviter l’avertissement. */
export const NATIVE_DRIVER = Platform.OS !== 'web';
