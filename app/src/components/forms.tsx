import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon, IconName } from './Icon';
import { Text } from './Text';
import { C, Card, Field, formatDate, parseDate, shortDate } from './ui';

/** Champ de date tolérant (JJ/MM/AAAA ou AAAA-MM-JJ) ; transmet la date ISO quand elle est valide, null quand le champ est vidé. */
export function DateField({ label, value, onChange, hint, required }: { label: string; value: string | null; onChange: (v: string | null) => void; hint?: string; required?: boolean }) {
  const [text, setText] = useState(value ? formatDate(value) : '');
  const invalid = text.trim().length >= 8 && !parseDate(text);
  return (
    <Field label={label} value={text} placeholder="JJ/MM/AAAA" keyboardType="numbers-and-punctuation"
      hint={invalid ? 'Date non reconnue : écris-la par exemple 15/03/2027.' : required && !text ? 'Date obligatoire.' : hint}
      onChangeText={(v) => { setText(v); if (v.trim() === '') { if (!required) onChange(null); } else { const iso = parseDate(v); if (iso) onChange(iso); } }} />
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
    <Pressable accessibilityRole="button" accessibilityLabel={`${title} : ${subtitle}`} onPress={() => router.push(href as never)} style={({ pressed }) => ({
      width: '31.8%', minHeight: 104, backgroundColor: accent ? C.primary : C.card, borderRadius: 22, padding: 14, transform: [{ scale: pressed ? 0.96 : 1 }],
    })}>
      <Icon name={icon} size={22} color={accent ? '#fff' : C.glow} />
      <Text style={{ fontSize: 15, fontWeight: '700', color: accent ? '#fff' : C.text, marginTop: 10 }} numberOfLines={1} adjustsFontSizeToFit>{title}</Text>
      <Text style={{ fontSize: 12, color: accent ? 'rgba(255,255,255,0.75)' : C.muted, marginTop: 2 }} numberOfLines={1}>{subtitle}</Text>
    </Pressable>
  );
}

/** Affichage progressif des longues listes : on ne construit que ce qui est visible. */
export function usePaged<T>(items: T[], page = 40) {
  const [n, setN] = useState(page);
  const more = items.length > n ? (
    <Pressable onPress={() => setN(n + page)} style={{ alignItems: 'center', paddingVertical: 14, minHeight: 44 }}>
      <Text style={{ fontSize: 15, fontWeight: '600', color: C.primary }}>Afficher plus ({items.length - n} restants)</Text>
    </Pressable>
  ) : null;
  return [items.slice(0, n), more] as const;
}
