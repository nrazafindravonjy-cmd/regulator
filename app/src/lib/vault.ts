import { Directory, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

/** Efface les fichiers du coffre local (déconnexion, suppression du compte). */
export function clearVault() {
  if (Platform.OS === 'web') return;
  try {
    const dir = new Directory(Paths.document, 'coffre');
    if (dir.exists) dir.delete();
  } catch {}
}
