import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Text } from '../components/Text';
import { Backdrop, Button, C, Chip, RoundButton } from '../components/ui';
import { celebrate, haptic, motion } from '../lib/feedback';
import { dayKey } from '../lib/ritual';
import { cancelFocusEnd, scheduleFocusEnd } from '../lib/notifications';
import { useStore } from '../lib/store';

const PRESETS = [25, 50, 90];
const R = 118;
const LEN = 2 * Math.PI * R;

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/** Écran plein, sans distraction : la tâche du moment et un minuteur de séance. */
export default function Focus() {
  // Écran allumé pendant le focus ; échec sans gravité (navigateur sans Wake Lock, sortie très rapide).
  useEffect(() => {
    activateKeepAwakeAsync('focus').catch(() => {});
    return () => { deactivateKeepAwake('focus').catch(() => {}); };
  }, []);
  const insets = useSafeAreaInsets();
  const { steps, saveStep, addFocus } = useStore();
  const [minutes, setMinutes] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const endAt = useRef(0);
  const notif = useRef<string | null>(null);
  const stopNotif = () => { cancelFocusEnd(notif.current); notif.current = null; };
  // Quitter l’écran abandonne la séance : on retire le rappel de fin.
  useEffect(() => stopNotif, []);
  const breath = useRef(new Animated.Value(0)).current;

  const active = steps.filter((s) => !s.hidden && s.phase !== 'situations');
  const step = active.find((s) => s.status === 'in_progress' && s.tasks.some((t) => !t.done)) ?? active.find((s) => s.status !== 'done' && s.tasks.some((t) => !t.done));
  const task = step?.tasks.find((t) => !t.done);

  // Le temps restant se calcule depuis l’heure de fin : il reste juste même si l’app passe en arrière-plan.
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        setRunning(false);
        notif.current = null;
        addFocus(minutes);
        celebrate({ title: 'Séance terminée', subtitle: `${minutes} minutes de travail concentré. Fais une vraie pause.` });
      }
    }, 500);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!running || motion.reduced) { breath.stopAnimation(); breath.setValue(0); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(breath, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(breath, { toValue: 0, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [running]);

  const toggle = () => {
    haptic();
    if (running) { setRunning(false); stopNotif(); return; }
    const secs = left > 0 ? left : minutes * 60; // relancer après la fin repart d’une séance complète
    if (left === 0) setLeft(secs);
    endAt.current = Date.now() + secs * 1000;
    setRunning(true);
    scheduleFocusEnd(new Date(endAt.current), minutes).then((id) => { notif.current = id; });
  };
  const pick = (m: number) => { setMinutes(m); setLeft(m * 60); setRunning(false); stopNotif(); };
  const finishTask = () => {
    if (!step || !task) return;
    const tasks = step.tasks.map((t) => (t.id === task.id ? { ...t, done: true, doneAt: dayKey() } : t));
    const all = tasks.every((t) => t.done);
    saveStep({ ...step, tasks, status: all ? 'done' : 'in_progress' });
    celebrate(all ? { title: 'Étape terminée', subtitle: step.title } : { title: 'Tâche faite', subtitle: task.title });
  };

  const progress = 1 - left / (minutes * 60);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Backdrop />
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <RoundButton icon="back" label="Quitter le focus" onPress={() => router.back()} />
        <Text style={{ fontSize: 13, color: C.muted, letterSpacing: 1.4, textTransform: 'uppercase', fontWeight: '600' }}>Mode focus</Text>
      </View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 }}>
        {step ? <Text style={{ fontSize: 13, color: C.glow, textAlign: 'center', fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' }} numberOfLines={1}>{step.title}</Text> : null}
        <Text style={{ fontSize: 24, fontWeight: '700', color: C.text, textAlign: 'center', marginTop: 8, marginBottom: 28 }} numberOfLines={3}>
          {task?.title ?? 'Aucune tâche en attente : choisis ce que tu veux avancer.'}
        </Text>

        <View style={{ width: R * 2 + 24, height: R * 2 + 24, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={{
            position: 'absolute', width: R * 2 - 20, height: R * 2 - 20, borderRadius: R, backgroundColor: C.primarySoft,
            transform: [{ scale: breath.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.02] }) }],
          }} />
          <Svg width={R * 2 + 24} height={R * 2 + 24} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
            <Circle cx={R + 12} cy={R + 12} r={R} stroke={C.border} strokeWidth={8} fill="none" />
            <Circle cx={R + 12} cy={R + 12} r={R} stroke={C.primary} strokeWidth={8} fill="none" strokeLinecap="round"
              strokeDasharray={`${LEN} ${LEN}`} strokeDashoffset={LEN * (1 - progress)} />
          </Svg>
          <Pressable onPress={toggle} style={{ alignItems: 'center' }} accessibilityRole="button" accessibilityLabel={`${running ? 'Mettre en pause' : 'Démarrer'} la séance, ${Math.ceil(left / 60)} minutes restantes`}>
            <Text style={{ fontSize: 56, fontWeight: '800', color: C.text, fontVariant: ['tabular-nums'] }}>{mmss(left)}</Text>
            <Text style={{ fontSize: 14, color: C.muted, marginTop: 2 }}>{running ? 'Touche ici pour mettre en pause' : left === minutes * 60 ? 'Touche ici pour commencer' : 'En pause'}</Text>
          </Pressable>
        </View>

        <View style={{ flexDirection: 'row', marginTop: 24 }}>
          {PRESETS.map((m) => <Chip key={m} label={`${m} min`} active={minutes === m} onPress={() => pick(m)} />)}
        </View>
      </View>

      <View style={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 20, gap: 4 }}>
        <Button title={running ? 'Pause' : left === minutes * 60 ? 'Commencer la séance' : 'Reprendre'} onPress={toggle} />
        {task ? <Button kind="secondary" title="J’ai terminé cette tâche" onPress={finishTask} /> : null}
      </View>
    </View>
  );
}
