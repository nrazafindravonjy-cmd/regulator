import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from './Icon';

/** Palette : encre profonde, accent violet électrique, surfaces blanches sur fond brumeux. */
export const C = {
  bg: '#F5F5F8',
  card: '#FFFFFF',
  text: '#14141A',
  muted: '#8B8B96',
  faint: '#B9B9C3',
  border: '#ECECF1',
  primary: '#5B4CF0',
  primarySoft: '#EEECFF',
  glow: '#D9D3FF',
  success: '#5B4CF0',
  successSoft: '#EEECFF',
  warn: '#B7791F',
  warnSoft: '#FBF3E4',
  danger: '#D1435B',
  dangerSoft: '#FCEBEE',
};

const shadow = {
  shadowColor: '#2A2350',
  shadowOpacity: 0.06,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 },
  elevation: 2,
};

/** Fond dégradé commun à tous les écrans. */
export function Backdrop() {
  return (
    <LinearGradient
      colors={['#E4DFFF', '#F3F2FA', '#F6F6F8']}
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
        {back ? <RoundButton icon="back" onPress={() => router.back()} label="Retour" /> : <View />}
        {right ?? null}
      </View>
      {title ? (
        <View style={{ marginTop: 6, marginBottom: 18 }}>
          <Text numberOfLines={1} ellipsizeMode="clip" style={s.ghost}>{title}</Text>
          <Text style={s.title}>{title}</Text>
          {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
        </View>
      ) : null}
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Backdrop />
      {scroll ? (
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 120 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {head}
          <View style={{ paddingHorizontal: 16 }}>{children}</View>
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>{head}<View style={{ flex: 1, paddingHorizontal: 16 }}>{children}</View></View>
      )}
    </View>
  );
}

export function RoundButton({ icon, onPress, label, dark }: { icon: IconName; onPress: () => void; label: string; dark?: boolean }) {
  return (
    <Pressable accessibilityLabel={label} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.round, dark && { backgroundColor: C.text }, { opacity: pressed ? 0.7 : 1 }]}>
      <Icon name={icon} color={dark ? '#fff' : C.text} size={20} />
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
      {action ? <Pressable onPress={onAction} hitSlop={10}><Text style={{ color: C.primary, fontSize: 15, fontWeight: '500' }}>{action}</Text></Pressable> : null}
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
        <Text style={{ fontSize: 18, fontWeight: '700', color: full ? '#fff' : progress > 0 ? C.primary : C.faint }}>{value}</Text>
      </View>
      <Text numberOfLines={2} style={{ fontSize: 12, color: full || progress > 0 ? C.text : C.faint, marginTop: 6, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

export function Pill({ label, tone = 'accent', icon }: { label: string; tone?: 'accent' | 'muted' | 'warn' | 'danger' | 'dark'; icon?: IconName }) {
  const map = {
    accent: [C.primary, '#fff'], muted: [C.border, C.muted], warn: [C.warnSoft, C.warn], danger: [C.dangerSoft, C.danger], dark: [C.text, '#fff'],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', maxWidth: '100%', backgroundColor: bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, gap: 4 }}>
      {icon ? <Icon name={icon} size={12} color={fg} stroke={2.4} /> : null}
      <Text numberOfLines={1} style={{ flexShrink: 1, color: fg, fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' }}>{label}</Text>
    </View>
  );
}

export function Button({ title, onPress, kind = 'primary', small, disabled }: {
  title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger'; small?: boolean; disabled?: boolean;
}) {
  const bg = kind === 'primary' ? C.text : kind === 'danger' ? C.dangerSoft : C.card;
  const fg = kind === 'primary' ? '#fff' : kind === 'danger' ? C.danger : C.text;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.btn, small && s.btnSmall, kind === 'secondary' && { borderWidth: 1, borderColor: C.border }, { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 }]}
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
        style={[s.input, props.multiline && { minHeight: 100, textAlignVertical: 'top' }, props.style]}
      />
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Chip({ label, active, onPress, color }: { label: string; active?: boolean; onPress?: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && { backgroundColor: color ?? C.text, borderColor: color ?? C.text }]}>
      <Text style={{ color: active ? '#fff' : C.text, fontSize: 14, fontWeight: active ? '600' : '400' }}>{label}</Text>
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
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={onPress} hitSlop={8}
      style={[s.check, checked && { backgroundColor: C.primary, borderColor: C.primary }]}>
      {checked ? <Icon name="check" size={14} color="#fff" stroke={3} /> : null}
    </Pressable>
  );
}

export const isValidDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v).getTime());
export const today = () => new Date().toISOString().slice(0, 10);
export function formatDate(d: string) {
  const [y, m, day] = d.split('-');
  return `${day}/${m}/${y}`;
}
const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export function shortDate(d: string) {
  const [y, m, day] = d.split('-').map(Number);
  return `${day} ${MONTHS[m - 1]} ${y}`;
}

const s = StyleSheet.create({
  ghost: { position: 'absolute', top: -22, left: -6, right: -40, fontSize: 92, fontWeight: '800', color: '#14141A', opacity: 0.045, letterSpacing: -3 },
  title: { fontSize: 46, fontWeight: '400', color: C.text, letterSpacing: -1.6 },
  subtitle: { fontSize: 15, color: C.muted, marginTop: 4 },
  round: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.75)', alignItems: 'center', justifyContent: 'center', ...shadow },
  card: { backgroundColor: C.card, borderRadius: 28, padding: 20, marginBottom: 12, ...shadow },
  label: { fontSize: 13, fontWeight: '600', color: C.muted, letterSpacing: 1.6, textTransform: 'uppercase' },
  h1: { fontSize: 28, fontWeight: '600', color: C.text, letterSpacing: -0.8, marginBottom: 6 },
  h2: { fontSize: 18, fontWeight: '600', color: C.text, marginTop: 4, marginBottom: 10, letterSpacing: -0.3 },
  p: { fontSize: 15, lineHeight: 23, color: C.text },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border, gap: 8 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.primary, marginHorizontal: -4, zIndex: 1, borderWidth: 3, borderColor: C.bg },
  badge: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.border, alignItems: 'center', justifyContent: 'center' },
  badgeGlow: { shadowColor: C.primary, shadowOpacity: 0.45, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  btn: { paddingVertical: 15, paddingHorizontal: 18, borderRadius: 999, alignItems: 'center', marginVertical: 5 },
  btnSmall: { paddingVertical: 10, paddingHorizontal: 14 },
  btnText: { fontSize: 16, fontWeight: '600' },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: C.muted, marginBottom: 6, letterSpacing: 1, textTransform: 'uppercase' },
  hint: { fontSize: 12, color: C.muted, marginTop: 6 },
  input: { backgroundColor: C.card, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, color: C.text, borderWidth: 1, borderColor: C.border },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: C.border, marginRight: 8, marginBottom: 8, backgroundColor: C.card },
  barBg: { height: 6, backgroundColor: C.border, borderRadius: 3, overflow: 'hidden' },
  barFg: { height: 6, backgroundColor: C.primary, borderRadius: 3 },
  check: { width: 24, height: 24, borderRadius: 8, borderWidth: 1.8, borderColor: C.faint, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
});
