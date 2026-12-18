import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from './Icon';
import { C } from './ui';

const ICONS: Record<string, IconName> = { parcours: 'path', echeances: 'calendar', bourses: 'award', journal: 'book', profil: 'user' };

type Props = {
  state: { index: number; routes: { key: string; name: string }[] };
  descriptors: Record<string, { options: { title?: string } }>;
  navigation: { navigate: (name: string) => void; emit: (e: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean } };
};

/** Barre d’onglets flottante : l’onglet actif devient une pastille sombre. */
export function TabBar({ state, descriptors, navigation }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ position: 'absolute', left: 12, right: 12, bottom: Math.max(insets.bottom, 12) }}>
      <View
        style={{
          flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 34, padding: 6,
          shadowColor: '#2A2350', shadowOpacity: 0.12, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 8,
        }}
      >
        {state.routes.map((route, i) => {
          const active = state.index === i;
          const label = descriptors[route.key]?.options.title ?? route.name;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={label}
              onPress={() => {
                const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!active && !e.defaultPrevented) navigation.navigate(route.name);
              }}
              style={{ flex: active ? 1.35 : 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 28, backgroundColor: active ? C.text : 'transparent' }}
            >
              <Icon name={ICONS[route.name] ?? 'path'} size={21} color={active ? '#fff' : C.muted} />
              <Text numberOfLines={1} style={{ fontSize: 11, marginTop: 3, color: active ? '#fff' : C.muted, fontWeight: active ? '600' : '400' }}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
