import { router } from 'expo-router';
import { motion, NATIVE_DRIVER } from '../lib/feedback';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, ScrollView, ScrollViewInstance, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { Icon } from '../components/Icon';
import { Text } from '../components/Text';
import { Backdrop, C, RoundButton, goBack } from '../components/ui';
import { useStore } from '../lib/store';
import { PHASES, Step } from '../lib/types';

const ROW = 112;
const PHASE_GAP = 72;
const NODE = 44;
const COLS = [0.22, 0.5, 0.78, 0.5];

type Node = { step: Step; x: number; y: number; index: number; phaseStart?: string };

function Pulse({ x, y }: { x: number; y: number }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (motion.reduced) return; // pas de pulsation infinie si l’utilisateur réduit les animations
    const loop = Animated.loop(Animated.timing(t, { toValue: 1, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE_DRIVER }));
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', left: x - NODE, top: y - NODE, width: NODE * 2, height: NODE * 2, borderRadius: NODE,
      backgroundColor: C.primary,
      opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] }),
      transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.3] }) }],
    }} />
  );
}

/** Le parcours vu comme un chemin : chaque étape est un jalon, la position actuelle avance. */
export default function Carte() {
  const { steps } = useStore();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scroll = useRef<ScrollViewInstance>(null);
  const w = Math.min(width, 560) - 32;

  const active = steps.filter((s) => !s.hidden && s.phase !== 'situations');
  const currentIndex = active.findIndex((s) => s.status !== 'done');

  const nodes = useMemo(() => {
    const out: Node[] = [];
    let y = 40;
    let prevPhase = '';
    active.forEach((step, index) => {
      let phaseStart: string | undefined;
      if (step.phase !== prevPhase) {
        phaseStart = PHASES.find((p) => p.id === step.phase)?.label;
        y += index === 0 ? PHASE_GAP - 30 : PHASE_GAP;
        prevPhase = step.phase;
      }
      out.push({ step, index, x: COLS[index % COLS.length] * w, y, phaseStart });
      y += ROW;
    });
    return out;
  }, [active.map((s) => s.id + s.status).join(), w]);

  const height = (nodes[nodes.length - 1]?.y ?? 0) + 160;
  const seg = (a: Node, b: Node) => `M${a.x} ${a.y} C${a.x} ${(a.y + b.y) / 2} ${b.x} ${(a.y + b.y) / 2} ${b.x} ${b.y}`;
  const reached = currentIndex === -1 ? nodes.length - 1 : currentIndex;

  useEffect(() => {
    const n = nodes[Math.max(0, reached)];
    if (n) setTimeout(() => scroll.current?.scrollTo({ y: Math.max(0, n.y - 260), animated: true }), 350);
  }, []);

  const done = active.filter((s) => s.status === 'done').length;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Backdrop />
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <RoundButton icon="back" label="Retour" onPress={() => goBack()} />
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ fontSize: 13, color: C.muted, letterSpacing: 1.4, textTransform: 'uppercase', fontWeight: '600' }}>Carte du parcours</Text>
          <Text style={{ fontSize: 15, color: C.text, marginTop: 2 }}>{done} jalons franchis sur {active.length}</Text>
        </View>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: insets.bottom + 60, alignItems: 'center' }} showsVerticalScrollIndicator={false}>
        <View style={{ width: w, height }}>
          <Svg width={w} height={height} style={{ position: 'absolute' }}>
            <Defs>
              <LinearGradient id="done" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#B4AAFF" />
                <Stop offset="1" stopColor="#7C6CFF" />
              </LinearGradient>
            </Defs>
            {nodes.slice(1).map((n, i) => {
              const a = nodes[i];
              const isDone = i < reached;
              return <Path key={n.step.id} d={seg(a, n)} stroke={isDone ? 'url(#done)' : C.border} strokeWidth={isDone ? 6 : 4}
                strokeDasharray={isDone ? undefined : '2 10'} strokeLinecap="round" fill="none" />;
            })}
          </Svg>

          {nodes.map((n) => {
            const isDone = n.step.status === 'done';
            const isCurrent = n.index === currentIndex;
            const left = n.x < w / 2;
            const size = isCurrent ? NODE + 12 : NODE;
            return (
              <View key={n.step.id}>
                {n.phaseStart ? (
                  <View style={{ position: 'absolute', top: n.y - PHASE_GAP + 4, left: 0, right: 0, alignItems: 'center' }}>
                    <View style={{ backgroundColor: C.card2, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: C.border }}>
                      <Text style={{ fontSize: 12, color: C.glow, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' }}>{n.phaseStart}</Text>
                    </View>
                  </View>
                ) : null}
                {isCurrent ? <Pulse x={n.x} y={n.y} /> : null}
                <Pressable onPress={() => router.push(`/step/${n.step.id}`)} hitSlop={10} accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{
                  position: 'absolute', left: n.x - size / 2, top: n.y - size / 2, width: size, height: size, borderRadius: size / 2,
                  alignItems: 'center', justifyContent: 'center',
                  backgroundColor: isDone || isCurrent ? C.primary : C.card,
                  borderWidth: isDone || isCurrent ? 0 : 2, borderColor: n.step.status === 'in_progress' ? C.warn : C.border,
                }}>
                  {isDone
                    ? <Icon name="check" size={20} color="#fff" stroke={3} />
                    : <Text style={{ fontSize: isCurrent ? 18 : 15, fontWeight: '700', color: isCurrent ? '#fff' : C.muted }}>{n.index + 1}</Text>}
                </Pressable>
                <Pressable onPress={() => router.push(`/step/${n.step.id}`)} accessibilityRole="button"
                  accessibilityLabel={`Étape ${n.index + 1} : ${n.step.title}, ${isDone ? 'terminée' : n.step.status === 'in_progress' ? 'en cours' : 'à faire'}`} style={{
                  position: 'absolute', top: n.y - 22, width: w * 0.42,
                  ...(left ? { left: n.x + size / 2 + 12 } : { left: n.x - size / 2 - 12 - w * 0.42 }),
                }}>
                  {isCurrent ? <Text style={{ fontSize: 11, color: C.glow, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', textAlign: left ? 'left' : 'right' }}>Tu es ici</Text> : null}
                  <Text numberOfLines={3} style={{ fontSize: 14, fontWeight: isCurrent ? '700' : '500', color: isDone ? C.muted : C.text, textAlign: left ? 'left' : 'right' }}>{n.step.title}</Text>
                </Pressable>
              </View>
            );
          })}

          {nodes.length ? (
            <View style={{ position: 'absolute', top: height - 80, left: 0, right: 0, alignItems: 'center' }}>
              <Icon name="award" size={30} color={currentIndex === -1 ? C.primary : C.faint} />
              <Text style={{ fontSize: 15, fontWeight: '700', color: currentIndex === -1 ? C.text : C.faint, marginTop: 6 }}>Docteur·e</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
