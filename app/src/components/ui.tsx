import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';

export const C = {
  bg: '#F6F5F2',
  card: '#FFFFFF',
  text: '#1D1D1F',
  muted: '#6B6B70',
  border: '#E3E1DC',
  primary: '#2F5D8A',
  primarySoft: '#E5EEF6',
  success: '#2E7D4F',
  successSoft: '#E3F2E8',
  warn: '#B26A00',
  warnSoft: '#FBF0DE',
  danger: '#B3261E',
  dangerSoft: '#F9E3E1',
};

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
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

export function Button({ title, onPress, kind = 'primary', small, disabled }: {
  title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger'; small?: boolean; disabled?: boolean;
}) {
  const bg = kind === 'primary' ? C.primary : kind === 'danger' ? C.dangerSoft : C.primarySoft;
  const fg = kind === 'primary' ? '#fff' : kind === 'danger' ? C.danger : C.primary;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.btn, small && s.btnSmall, { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 }]}
    >
      <Text style={[s.btnText, { color: fg }, small && { fontSize: 14 }]}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, hint, ...props }: TextInputProps & { label?: string; hint?: string }) {
  return (
    <View style={{ marginBottom: 12 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={C.muted}
        {...props}
        style={[s.input, props.multiline && { minHeight: 90, textAlignVertical: 'top' }, props.style]}
      />
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Chip({ label, active, onPress, color }: { label: string; active?: boolean; onPress?: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && { backgroundColor: color ?? C.primary, borderColor: color ?? C.primary }]}>
      <Text style={{ color: active ? '#fff' : C.text, fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <View style={s.barBg}>
      <View style={[s.barFg, { width: `${Math.round(value * 100)}%` }]} />
    </View>
  );
}

export const isValidDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v).getTime());
export const today = () => new Date().toISOString().slice(0, 10);
export function formatDate(d: string) {
  const [y, m, day] = d.split('-');
  return `${day}/${m}/${y}`;
}

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.border },
  h1: { fontSize: 24, fontWeight: '700', color: C.text, marginBottom: 8 },
  h2: { fontSize: 17, fontWeight: '700', color: C.text, marginTop: 8, marginBottom: 8 },
  p: { fontSize: 15, lineHeight: 22, color: C.text },
  btn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center', marginVertical: 4 },
  btnSmall: { paddingVertical: 8, paddingHorizontal: 12 },
  btnText: { fontSize: 16, fontWeight: '600' },
  label: { fontSize: 13, fontWeight: '600', color: C.muted, marginBottom: 4 },
  hint: { fontSize: 12, color: C.muted, marginTop: 4 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 12, fontSize: 15, color: C.text },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: C.border, marginRight: 8, marginBottom: 8, backgroundColor: '#fff' },
  barBg: { height: 8, backgroundColor: C.border, borderRadius: 4, overflow: 'hidden' },
  barFg: { height: 8, backgroundColor: C.success },
});
