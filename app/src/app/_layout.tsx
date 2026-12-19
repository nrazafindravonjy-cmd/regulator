import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { C } from '../components/ui';
import { StoreProvider } from '../lib/store';

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
      </Stack>
    </StoreProvider>
  );
}
