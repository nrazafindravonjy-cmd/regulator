import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { Celebration as C8, onCelebrate } from '../lib/feedback';
import { Icon } from './Icon';
import { Text } from './Text';
import { C } from './ui';

const N = 18;
const COLORS = ['#7C6CFF', '#B4AAFF', '#E8B04F', '#FF6B81', '#F2F2F7'];

/** Éclat de particules et carte de félicitation, affichés par-dessus l’app. */
export function CelebrationHost() {
  const [item, setItem] = useState<C8 | null>(null);
  const t = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => onCelebrate((c) => {
    clearTimeout(timer.current);
    setItem(c);
    t.setValue(0);
    Animated.timing(t, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    timer.current = setTimeout(() => setItem(null), c.big ? 3200 : 2200);
  }), []);

  if (!item) return null;
  const scale = t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.6, 1.06, 1] });
  return (
    <Pressable style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(8,8,12,0.55)' }]} onPress={() => setItem(null)}>
      {Array.from({ length: N }, (_, i) => {
        const a = (i / N) * Math.PI * 2;
        const r = 120 + (i % 3) * 40;
        return (
          <Animated.View key={i} style={{
            position: 'absolute', width: i % 2 ? 8 : 12, height: i % 2 ? 8 : 12, borderRadius: 6, backgroundColor: COLORS[i % COLORS.length],
            opacity: t.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }),
            transform: [
              { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * r] }) },
              { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(a) * r + 30] }) },
            ],
          }} />
        );
      })}
      <Animated.View style={{ transform: [{ scale }], opacity: t.interpolate({ inputRange: [0, 0.3], outputRange: [0, 1], extrapolate: 'clamp' }),
        backgroundColor: C.card, borderRadius: 32, paddingVertical: 28, paddingHorizontal: 28, alignItems: 'center', maxWidth: 320, borderWidth: 1, borderColor: C.border }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
          <Icon name={item.big ? 'award' : 'check'} size={30} color="#fff" stroke={2.6} />
        </View>
        <Text style={{ fontSize: 24, fontWeight: '700', color: C.text, textAlign: 'center' }}>{item.title}</Text>
        {item.subtitle ? <Text style={{ fontSize: 15, color: C.muted, textAlign: 'center', marginTop: 8 }}>{item.subtitle}</Text> : null}
      </Animated.View>
    </Pressable>
  );
}
