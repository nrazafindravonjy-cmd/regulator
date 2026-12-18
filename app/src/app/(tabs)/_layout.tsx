import { Tabs } from 'expo-router';
import { ColorValue, Text } from 'react-native';
import { C } from '../../components/ui';

const icon = (glyph: string) => ({ color }: { color: ColorValue }) => <Text style={{ color, fontSize: 18 }}>{glyph}</Text>;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: C.primary, headerTintColor: C.text, sceneStyle: { backgroundColor: C.bg } }}>
      <Tabs.Screen name="parcours" options={{ title: 'Parcours', tabBarIcon: icon('◎') }} />
      <Tabs.Screen name="echeances" options={{ title: 'Échéances', tabBarIcon: icon('◷') }} />
      <Tabs.Screen name="bourses" options={{ title: 'Bourses', tabBarIcon: icon('€') }} />
      <Tabs.Screen name="journal" options={{ title: 'Journal', tabBarIcon: icon('✎') }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarIcon: icon('⚙') }} />
    </Tabs>
  );
}
