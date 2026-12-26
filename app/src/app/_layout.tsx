import { BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold, HankenGrotesk_700Bold, HankenGrotesk_800ExtraBold } from '@expo-google-fonts/hanken-grotesk';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image, View } from 'react-native';
import { CelebrationHost } from '../components/Celebration';
import { Intro } from '../components/Intro';
import { C } from '../components/ui';
import { StoreProvider } from '../lib/store';
import { LangProvider } from '../lib/i18n';

export default function RootLayout() {
  const [loaded] = useFonts({
    BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold,
    HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold, HankenGrotesk_700Bold, HankenGrotesk_800ExtraBold,
  });
  // Pendant le chargement des polices, le logo reste affiché : pas d’écran vide avant l’ouverture.
  if (!loaded) return <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}><Image source={require('../../assets/icon.png')} style={{ width: 91, height: 91, borderRadius: 23 }} /></View>;
  return (
    <LangProvider>
    <StoreProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'fade_from_bottom' }} />
      <CelebrationHost />
      <Intro />
    </StoreProvider>
    </LangProvider>
  );
}
