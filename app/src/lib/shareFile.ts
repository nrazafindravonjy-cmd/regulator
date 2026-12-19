import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';

/**
 * Partage un texte sous forme de fichier : un long export passé en message dépasserait
 * la limite de taille des échanges entre applications sur Android.
 */
export async function shareTextFile(name: string, content: string, mimeType: string, uti?: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return null;
  }
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  await file.write(content);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, { mimeType, UTI: uti, dialogTitle: name });
    return null;
  }
  if (content.length < 100000) { await Share.share({ message: content }); return null; }
  return 'Le partage de fichiers n’est pas disponible sur cet appareil.';
}
