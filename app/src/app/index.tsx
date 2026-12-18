import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useStore } from '../lib/store';

export default function Gate() {
  const { ready, loggedIn, profile } = useStore();
  if (!ready) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator /></View>;
  if (!loggedIn) return <Redirect href="/login" />;
  if (!profile) return <Redirect href="/onboarding" />;
  return <Redirect href="/parcours" />;
}
