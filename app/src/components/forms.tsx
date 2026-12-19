import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon, IconName } from './Icon';
import { Text } from './Text';
import { C, Card, Field, isValidDate, shortDate } from './ui';

/** Champ de date AAAA-MM-JJ : la valeur n’est transmise que lorsqu’elle est valide ou vide. */
export function DateField({ label, value, onChange, hint }: { label: string; value: string | null; onChange: (v: string | null) => void; hint?: string }) {
  const [text, setText] = useState(value ?? '');
  return (
    <Field label={label} value={text} placeholder="AAAA-MM-JJ" hint={hint}
      onChangeText={(v) => { setText(v); if (v === '') onChange(null); else if (isValidDate(v)) onChange(v); }} />
  );
}

export function NumberField({ label, value, onChange, hint }: { label: string; value: number | null; onChange: (v: number | null) => void; hint?: string }) {
  const [text, setText] = useState(value == null ? '' : String(value));
  return (
    <Field label={label} value={text} keyboardType="numeric" hint={hint}
      onChangeText={(v) => { setText(v); const n = Number(v.replace(',', '.').replace(/\s/g, '')); onChange(v.trim() === '' || isNaN(n) ? null : n); }} />
  );
}

/** Ligne de liste : titre, sous-titre et éventuellement une date ou une pastille à droite. */
export function ItemRow({ title, subtitle, date, tag, tagColor, onPress, last }: {
  title: string; subtitle?: string; date?: string | null; tag?: string; tagColor?: string; onPress: () => void; last?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.border }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, color: C.text, fontWeight: '500' }} numberOfLines={2}>{title}</Text>
          {subtitle ? <Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }} numberOfLines={2}>{subtitle}</Text> : null}
        </View>
        {tag ? (
          <View style={{ backgroundColor: C.card2, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: tagColor ?? C.muted }}>{tag}</Text>
          </View>
        ) : null}
        {date ? <Text style={{ fontSize: 13, color: C.primary, fontWeight: '600' }}>{shortDate(date)}</Text> : null}
        <Icon name="chevron" size={16} color={C.faint} />
      </View>
    </Pressable>
  );
}

export function ListCard({ children, empty }: { children: React.ReactNode[]; empty: string }) {
  return (
    <Card style={{ paddingVertical: children.length ? 4 : 20 }}>
      {children.length ? children : <Text style={{ fontSize: 15, color: C.muted }}>{empty}</Text>}
    </Card>
  );
}

/** Tuile d’accès rapide aux outils. */
export function Tile({ icon, title, subtitle, href, accent }: { icon: IconName; title: string; subtitle: string; href: string; accent?: boolean }) {
  return (
    <Pressable onPress={() => router.push(href as never)} style={({ pressed }) => ({
      width: 138, backgroundColor: accent ? C.primary : C.card, borderRadius: 24, padding: 16, transform: [{ scale: pressed ? 0.96 : 1 }],
    })}>
      <Icon name={icon} size={22} color={accent ? '#fff' : C.glow} />
      <Text style={{ fontSize: 16, fontWeight: '700', color: accent ? '#fff' : C.text, marginTop: 10 }}>{title}</Text>
      <Text style={{ fontSize: 12, color: accent ? 'rgba(255,255,255,0.75)' : C.muted, marginTop: 2 }} numberOfLines={2}>{subtitle}</Text>
    </Pressable>
  );
}
