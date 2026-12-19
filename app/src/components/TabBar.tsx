import { Pressable, View } from 'react-native';
import { Text } from './Text';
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
          flexDirection: 'row', backgroundColor: 'rgba(28,28,38,0.96)', borderWidth: 1, borderColor: C.border, borderRadius: 34, padding: 6,
          shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 8,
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
              style={{ flex: active ? 1.35 : 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 28, backgroundColor: active ? C.primary : 'transparent' }}
            >
              <Icon name={ICONS[route.name] ?? 'path'} size={21} color={active ? C.onPrimary : C.muted} />
              <Text numberOfLines={1} style={{ fontSize: 12, marginTop: 3, color: active ? C.onPrimary : C.muted, fontWeight: active ? '600' : '400' }}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
