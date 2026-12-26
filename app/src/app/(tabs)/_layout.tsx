import { Tabs } from 'expo-router';
import { TabBar } from '../../components/TabBar';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="parcours" options={{ title: 'Accueil' }} />
      <Tabs.Screen name="these" options={{ title: 'Ma thèse' }} />
      <Tabs.Screen name="bourses" options={{ title: 'Bourses' }} />
      <Tabs.Screen name="journal" options={{ title: 'Journal' }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil' }} />
    </Tabs>
  );
}
