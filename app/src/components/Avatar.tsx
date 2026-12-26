import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'react-native';
import { Text } from './Text';
import { C } from './ui';

export const AVATAR_PRESETS: [string, string][] = [
  [C.primary, '#9C8CFF'], ['#E8B04F', '#FF8A5B'], ['#2FB98A', '#7CE0B5'], ['#FF6B81', '#FFA3B1'], ['#3A8DFF', '#8CC2FF'], ['#8E8E9C', '#C9C9D6'],
];

/** Photo de profil, ou initiales sur un dégradé choisi. */
export function Avatar({ name, avatar, size = 72 }: { name?: string; avatar?: string; size?: number }) {
  if (avatar?.startsWith('data:image/')) {
    return <Image source={{ uri: avatar }} accessibilityLabel="Photo de profil" style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.card2 }} />;
  }
  const n = avatar?.startsWith('preset:') ? Number(avatar.slice(7)) : 0;
  const colors = AVATAR_PRESETS[n] ?? AVATAR_PRESETS[0];
  const initials = (name || 'Moi').split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: C.onPrimary, fontSize: size / 3, fontWeight: '700' }}>{initials}</Text>
    </LinearGradient>
  );
}
