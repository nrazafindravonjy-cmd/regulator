import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Text as RNText, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { motion, NATIVE_DRIVER } from '../lib/feedback';
import { C } from './ui';

/** Écran d’ouverture : le logo au centre, le nom en bas, quelques instants, puis fondu. */
export function Intro() {
  const insets = useSafeAreaInsets();
  const [done, setDone] = useState(false);
  const fade = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.86)).current;
  useEffect(() => {
    const quick = motion.reduced;
    Animated.timing(scale, { toValue: 1, duration: quick ? 0 : 700, easing: Easing.out(Easing.back(1.4)), useNativeDriver: NATIVE_DRIVER }).start();
    const t = setTimeout(() => {
      Animated.timing(fade, { toValue: 0, duration: quick ? 120 : 380, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE_DRIVER }).start(() => setDone(true));
    }, quick ? 600 : 1500);
    return () => clearTimeout(t);
  }, [fade, scale]);
  if (done) return null;
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', opacity: fade, zIndex: 100 }]}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Image source={require('../../assets/icon.png')} style={{ width: 104, height: 104, borderRadius: 26 }} accessibilityLabel="My PhD Journey" />
      </Animated.View>
      <View style={{ position: 'absolute', bottom: insets.bottom + 40, alignItems: 'center' }}>
        <RNText style={{ color: C.text, fontSize: 18, fontFamily: 'BricolageGrotesque_700Bold', letterSpacing: 0.2 }}>My PhD Journey</RNText>
      </View>
    </Animated.View>
  );
}
