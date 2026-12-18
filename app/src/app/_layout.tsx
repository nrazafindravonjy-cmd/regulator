import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { C } from '../components/ui';
import { StoreProvider } from '../lib/store';

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerTintColor: C.primary, contentStyle: { backgroundColor: C.bg }, headerBackTitle: 'Retour' }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: 'Connexion', headerBackVisible: false }} />
        <Stack.Screen name="recovery-code" options={{ title: 'Code de récupération', headerBackVisible: false }} />
        <Stack.Screen name="onboarding" options={{ title: 'Mon parcours', headerBackVisible: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="step/[id]" options={{ title: 'Étape' }} />
        <Stack.Screen name="candidature/[id]" options={{ title: 'Candidature' }} />
        <Stack.Screen name="journal/[id]" options={{ title: 'Entrée du journal' }} />
      </Stack>
    </StoreProvider>
  );
}
