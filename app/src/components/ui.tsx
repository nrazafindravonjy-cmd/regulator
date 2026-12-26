import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Animated, Easing, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { Text } from './Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { haptic, motion, NATIVE_DRIVER } from '../lib/feedback';
import { dayKey } from '../lib/ritual';
import { Icon, IconName } from './Icon';
import { getLang, tr } from '../lib/i18n';

/** Palette sombre : fond presque noir, surfaces anthracite, accent violet électrique. */
export const C = {
  bg: '#0E0E13',
  card: '#17171F',
  card2: '#20202B',
  text: '#F2F2F7',
  muted: '#8E8E9C',
  faint: '#75758C',
  border: '#272733',
  primary: '#6B5AF0',
  /** Texte couleur marque : 5,4:1 minimum sur tous les fonds (WCAG AA). */
  link: '#9488FF',
  onPrimary: '#FFFFFF',
  primarySoft: '#221E3D',
  glow: '#B4AAFF',
  success: '#6B5AF0',
  successSoft: '#221E3D',
  warn: '#E8B04F',
  warnSoft: '#2B2314',
  danger: '#FF6B81',
  dangerSoft: '#2E161C',
};

const shadow = {
  shadowColor: '#000000',
  shadowOpacity: 0.35,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 },
  elevation: 2,
};

/** Fond dégradé commun à tous les écrans. */
export function Backdrop() {
  return (
    <LinearGradient
      colors={['#1D1840', '#121219', '#0E0E13']}
      locations={[0, 0.35, 1]}
      start={{ x: 1, y: 0 }}
      end={{ x: 0.2, y: 0.7 }}
      style={StyleSheet.absoluteFill}
    />
  );
}

/**
 * Écran type : grand titre avec son écho en filigrane, sous-titre, action à droite,
 * retour optionnel, contenu défilant.
 */
/** Retour : sans historique (lien direct, page rechargée), on revient à l’accueil au lieu de rester bloqué. */
export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export function Screen({ title, subtitle, back, right, children, scroll = true }: {
  title?: string;
  subtitle?: string;
  back?: boolean;
  right?: React.ReactNode;
  children: React.ReactNode;
  scroll?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const head = (
    <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 52 }}>
        {back ? <RoundButton icon="back" onPress={goBack} label="Retour" /> : <View />}
        {right ?? null}
      </View>
      {title ? (
        <View style={{ marginTop: 6, marginBottom: 18 }}>
          <Text style={s.title}>{title}</Text>
          {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
        </View>
      ) : null}
    </View>
  );
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Backdrop />
      {scroll ? (
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 120 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {head}
          <View style={{ paddingHorizontal: 16 }}><Appear>{children}</Appear></View>
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>{head}<View style={{ flex: 1, paddingHorizontal: 16 }}>{children}</View></View>
      )}
    </KeyboardAvoidingView>
  );
}

export function RoundButton({ icon, onPress, label, dark }: { icon: IconName; onPress: () => void; label: string; dark?: boolean }) {
  return (
    <Pressable accessibilityLabel={label} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.round, dark && { backgroundColor: C.primary }, { opacity: pressed ? 0.7 : 1 }]}>
      <Icon name={icon} color={C.text} size={20} />
    </Pressable>
  );
}

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [s.card, style, { transform: [{ scale: pressed ? 0.985 : 1 }] }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[s.card, style]}>{children}</View>;
}

/** Petit intitulé de section en capitales espacées, avec action optionnelle à droite. */
export function Label({ children, action, onAction }: { children: React.ReactNode; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
      <Text style={s.label}>{children}</Text>
      {action ? <Pressable onPress={onAction} hitSlop={10}><Text style={{ color: C.link, fontSize: 15, fontWeight: '500' }}>{action}</Text></Pressable> : null}
    </View>
  );
}

export function H1({ children }: { children: React.ReactNode }) {
  return <Text style={s.h1}>{children}</Text>;
}
export function H2({ children }: { children: React.ReactNode }) {
  return <Text style={s.h2}>{children}</Text>;
}
export function P({ children, muted, style }: { children: React.ReactNode; muted?: boolean; style?: object }) {
  return <Text style={[s.p, muted && { color: C.muted }, style]}>{children}</Text>;
}

/** Ligne libellé / valeur avec séparateur fin. */
export function Row({ label, value, unit, last, onPress }: { label: string; value?: string; unit?: string; last?: boolean; onPress?: () => void }) {
  const body = (
    <View style={[s.row, last && { borderBottomWidth: 0 }]}>
      <Text style={{ fontSize: 16, color: C.text, flex: 1 }}>{label}</Text>
      {value ? <Text style={{ fontSize: 17, fontWeight: '600', color: C.text, maxWidth: '55%', textAlign: 'right' }} numberOfLines={2}>{value}{unit ? <Text style={{ fontSize: 13, color: C.muted, fontWeight: '400' }}> {unit}</Text> : null}</Text> : null}
      {onPress ? <Icon name="chevron" size={16} color={C.faint} /> : null}
    </View>
  );
  return onPress ? <Pressable onPress={onPress}>{body}</Pressable> : body;
}

/** Tuile de chiffre clé. */
export function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <View style={[s.card, { flex: 1, padding: 16, marginBottom: 0 }]}>
      <Text style={{ fontSize: 30, fontWeight: '600', color: C.text, letterSpacing: -0.8 }}>{value}</Text>
      <Text style={{ fontSize: 14, color: C.muted, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

/** Rangée de tuiles reliées par de petits points lumineux. */
export function StatRow({ items }: { items: { value: string | number; label: string }[] }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
      {items.map((it, i) => (
        <React.Fragment key={i}>
          {i > 0 ? <View style={s.dot} /> : null}
          <Stat {...it} />
        </React.Fragment>
      ))}
    </View>
  );
}

/** Pastille ronde de progression : pleine quand l’objectif est atteint, avec un anneau partiel sinon. */
export function Badge({ value, label, progress, onPress }: { value: string; label: string; progress: number; onPress?: () => void }) {
  const full = progress >= 1;
  return (
    <Pressable onPress={onPress} style={{ alignItems: 'center', width: 76 }}>
      <View style={[s.badge, full ? { backgroundColor: C.primary, ...s.badgeGlow } : progress > 0 ? { borderColor: C.primary, borderWidth: 2.5, backgroundColor: C.primarySoft } : null]}>
        <Text style={{ fontSize: 18, fontWeight: '700', color: full ? C.onPrimary : progress > 0 ? C.primary : C.faint }}>{value}</Text>
      </View>
      <Text numberOfLines={2} style={{ fontSize: 12, color: full || progress > 0 ? C.text : C.faint, marginTop: 6, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

export function Pill({ label, tone = 'accent', icon }: { label: string; tone?: 'accent' | 'muted' | 'warn' | 'danger' | 'dark'; icon?: IconName }) {
  const map = {
    accent: [C.primary, C.onPrimary], muted: [C.card2, C.muted], warn: [C.warnSoft, C.warn], danger: [C.dangerSoft, C.danger], dark: [C.card2, C.text],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', maxWidth: '100%', backgroundColor: bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, gap: 4 }}>
      {icon ? <Icon name={icon} size={12} color={fg} stroke={2.4} /> : null}
      <Text numberOfLines={1} style={{ flexShrink: 1, color: fg, fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' }}>{label}</Text>
    </View>
  );
}

export function Button({ title, onPress, kind = 'primary', small, disabled }: {
  title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger'; small?: boolean; disabled?: boolean;
}) {
  const bg = kind === 'primary' ? C.primary : kind === 'danger' ? C.dangerSoft : C.card2;
  const fg = kind === 'primary' ? C.onPrimary : kind === 'danger' ? C.danger : C.text;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => { haptic(); onPress(); }}
      style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.97 : 1 }] }, s.btn, small && s.btnSmall, kind === 'secondary' && { borderWidth: 1, borderColor: C.border }, { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 }]}
    >
      <Text style={[s.btnText, { color: fg }, small && { fontSize: 14 }]}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, hint, ...props }: TextInputProps & { label?: string; hint?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      {label ? <Text style={s.fieldLabel}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={C.faint}
        {...props}
        placeholder={props.placeholder ? tr(props.placeholder) : props.placeholder}
        style={[s.input, props.multiline && { minHeight: 100, textAlignVertical: 'top' }, props.style]}
      />
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Chip({ label, active, onPress, color }: { label: string; active?: boolean; onPress?: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!active }} style={[s.chip, active && { backgroundColor: color ?? C.primary, borderColor: color ?? C.primary }]}>
      <Text style={{ color: active ? C.onPrimary : C.text, fontSize: 14, fontWeight: active ? '600' : '400' }}>{label}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <View style={s.barBg}>
      <View style={[s.barFg, { width: `${Math.max(2, Math.round(value * 100))}%` }]} />
    </View>
  );
}

export function Checkbox({ checked, onPress }: { checked: boolean; onPress: () => void }) {
  const scale = React.useRef(new Animated.Value(1)).current;
  const press = () => {
    haptic(checked ? 'tap' : 'success');
    scale.setValue(0.7);
    Animated.spring(scale, { toValue: 1, friction: 4, tension: 160, useNativeDriver: NATIVE_DRIVER }).start();
    onPress();
  };
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={press} hitSlop={8}>
      <Animated.View style={[s.check, checked && { backgroundColor: C.primary, borderColor: C.primary }, { transform: [{ scale }] }]}>
        {checked ? <Icon name="check" size={14} color={C.onPrimary} stroke={3} /> : null}
      </Animated.View>
    </Pressable>
  );
}

/** Apparition douce du contenu à l’ouverture d’un écran. */
export function Appear({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const t = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    if (motion.reduced) { t.setValue(1); return; }
    Animated.timing(t, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE_DRIVER }).start();
  }, []);
  return <Animated.View style={{ opacity: t, transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}>{children}</Animated.View>;
}

/** Loi de Postel : accepte JJ/MM/AAAA, JJ-MM-AAAA, JJ.MM.AAAA et AAAA-MM-JJ ; renvoie AAAA-MM-JJ ou null. */
export function parseDate(input: string): string | null {
  const v = input.trim();
  let y: number, m: number, d: number;
  let r = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(v);
  if (r) { y = +r[1]; m = +r[2]; d = +r[3]; }
  else if ((r = /^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4})$/.exec(v))) { d = +r[1]; m = +r[2]; y = +r[3]; }
  else return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt.toISOString().slice(0, 10);
}
export const isValidDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v).getTime());
/** Date du jour dans le fuseau de l’appareil (et non en UTC). */
export const today = () => dayKey();
const utc = (d: string) => { const [y, m, day] = d.split('-').map(Number); return Date.UTC(y, m - 1, day); };
/** Nombre de jours calendaires de a à b (dates AAAA-MM-JJ). */
export const daysBetween = (a: string, b: string) => Math.round((utc(b) - utc(a)) / 86400000);
export const addDays = (d: string, n: number) => new Date(utc(d) + n * 86400000).toISOString().slice(0, 10);
export function formatDate(d: string) {
  const [y, m, day] = d.split('-');
  return `${day}/${m}/${y}`;
}
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export function shortDate(d: string) {
  const [y, m, day] = d.split('-').map(Number);
  if (getLang() === 'en') return `${MONTHS_EN[m - 1]} ${day}, ${y}`;
  return `${day} ${MONTHS[m - 1]} ${y}`;
}

const s = StyleSheet.create({
  title: { fontSize: 40, lineHeight: 46, fontWeight: '800', color: C.text, letterSpacing: -1.4 },
  subtitle: { fontSize: 15, lineHeight: 21, color: C.muted, marginTop: 6 },
  round: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center', ...shadow },
  card: { backgroundColor: C.card, borderRadius: 28, padding: 20, marginBottom: 12, ...shadow },
  label: { fontSize: 13, fontWeight: '600', color: C.muted, letterSpacing: 1.6, textTransform: 'uppercase' },
  h1: { fontSize: 28, fontWeight: '600', color: C.text, letterSpacing: -0.8, marginBottom: 6 },
  h2: { fontSize: 18, fontWeight: '600', color: C.text, marginTop: 4, marginBottom: 10, letterSpacing: -0.3 },
  p: { fontSize: 15, lineHeight: 23, color: C.text },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border, gap: 8 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.primary, marginHorizontal: -4, zIndex: 1, borderWidth: 3, borderColor: C.bg },
  badge: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center' },
  badgeGlow: { shadowColor: C.primary, shadowOpacity: 0.45, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  btn: { minHeight: 52, paddingVertical: 15, paddingHorizontal: 18, borderRadius: 999, alignItems: 'center', justifyContent: 'center', marginVertical: 6 },
  btnSmall: { minHeight: 44, paddingVertical: 10, paddingHorizontal: 14 },
  btnText: { fontSize: 16, fontWeight: '600' },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: C.muted, marginBottom: 6, letterSpacing: 1, textTransform: 'uppercase' },
  hint: { fontSize: 12, color: C.muted, marginTop: 6 },
  input: { backgroundColor: C.card2, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, fontFamily: 'HankenGrotesk_400Regular', color: C.text, borderWidth: 1, borderColor: C.border },
  chip: { paddingVertical: 11, paddingHorizontal: 15, minHeight: 44, justifyContent: 'center', borderRadius: 999, borderWidth: 1, borderColor: C.border, marginRight: 8, marginBottom: 8, backgroundColor: C.card2 },
  barBg: { height: 6, backgroundColor: C.border, borderRadius: 3, overflow: 'hidden' },
  barFg: { height: 6, backgroundColor: C.primary, borderRadius: 3 },
  check: { width: 24, height: 24, borderRadius: 8, borderWidth: 1.8, borderColor: C.faint, alignItems: 'center', justifyContent: 'center', backgroundColor: C.card2 },
});

/** Rassure sur l’enregistrement automatique (visibilité de l’état du système). */
export function AutoSaveNote() {
  return <Text style={{ fontSize: 13, color: C.muted, textAlign: 'center', marginTop: 8 }}>Les modifications sont enregistrées automatiquement.</Text>;
}
