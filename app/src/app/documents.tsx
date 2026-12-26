import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, View } from 'react-native';
import { Icon } from '../components/Icon';
import { Text } from '../components/Text';
import { Button, C, Card, Chip, Label, P, Screen, shortDate } from '../components/ui';
import { newId } from '../lib/id';
import { dayKey } from '../lib/ritual';

const KEY = 'documents_v1';
const CATEGORIES = ['Inscription', 'Comité de suivi', 'Financement', 'Conventions', 'CV', 'Soutenance', 'Autre'];
type Doc = { id: string; name: string; file: string; category: string; added: string; size: number };

/** Coffre local : les fichiers restent sur le téléphone et ne sont pas synchronisés. */
export default function Documents() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [category, setCategory] = useState('Inscription');
  const dir = Platform.OS === 'web' ? null : new Directory(Paths.document, 'coffre');

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((r) => { try { if (r) setDocs(JSON.parse(r)); } catch {} }).catch(() => {});
  }, []);
  // Mise à jour fonctionnelle : jamais d’écrasement par une liste périmée après un sélecteur de fichiers.
  const persist = (f: (d: Doc[]) => Doc[]) => setDocs((cur) => { const next = f(cur); AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {}); return next; });
  // iOS change le chemin du dossier de l’app à chaque mise à jour : on retrouve le fichier par son nom.
  const fileOf = (d: Doc) => new File(dir!, d.file.split('/').pop()!);

  const add = async () => {
    if (!dir) { Alert.alert('Coffre', 'Le coffre de documents fonctionne sur téléphone uniquement.'); return; }
    try {
      const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: false });
      if (res.canceled || !res.assets?.[0]) return;
      const a = res.assets[0];
      if (!dir.exists) dir.create();
      const id = newId();
      const name = `${id}-${a.name.replace(/[^\w.\-]/g, '_').slice(-80)}`;
      await new File(a.uri).copy(new File(dir, name));
      const cat = category;
      persist((d) => [{ id, name: a.name, file: name, category: cat, added: dayKey(), size: a.size ?? 0 }, ...d]);
    } catch {
      Alert.alert('Ajout impossible', 'Le fichier n’a pas pu être copié dans le coffre (espace insuffisant ou fichier inaccessible).');
    }
  };
  const open = async (d: Doc) => {
    const f = fileOf(d);
    if (!f.exists) { Alert.alert('Fichier introuvable', 'Ce document n’est plus sur le téléphone. Supprime-le de la liste puis ajoute-le à nouveau.'); return; }
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(f.uri, { dialogTitle: d.name }).catch(() => {});
  };
  const del = (d: Doc) => Alert.alert('Supprimer ce document ?', d.name, [
    { text: 'Annuler', style: 'cancel' },
    { text: 'Supprimer', style: 'destructive', onPress: () => { try { const f = fileOf(d); if (f.exists) f.delete(); } catch {} persist((cur) => cur.filter((x) => x.id !== d.id)); } },
  ]);

  return (
    <Screen back title="Documents" subtitle="Range ici les pièces qu’on te demande souvent.">
      <Card>
        <P muted>Ces fichiers restent uniquement sur ce téléphone : ils ne sont pas envoyés sur le serveur et ne sont pas synchronisés. Pense à les sauvegarder ailleurs.</P>
        <Label>Catégorie du prochain ajout</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>
          {CATEGORIES.map((c) => <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} />)}
        </View>
        <Button title="Ajouter un document" onPress={add} />
      </Card>
      {CATEGORIES.filter((c) => docs.some((d) => d.category === c)).map((c) => (
        <View key={c}>
          <View style={{ paddingHorizontal: 6, marginTop: 8 }}><Label>{c}</Label></View>
          <Card style={{ paddingVertical: 4 }}>
            {docs.filter((d) => d.category === c).map((d) => (
              <Pressable key={d.id} onPress={() => open(d)} onLongPress={() => del(d)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Icon name="doc" size={20} color={C.glow} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, color: C.text }} numberOfLines={1}>{d.name}</Text>
                  <Text style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Ajouté le {shortDate(d.added)}{d.size ? ` · ${Math.max(1, Math.round(d.size / 1024))} Ko` : ''}</Text>
                </View>
                <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel={`Supprimer ${d.name}`} onPress={() => del(d)}><Icon name="trash" size={16} color={C.faint} /></Pressable>
              </Pressable>
            ))}
          </Card>
        </View>
      ))}
      {!docs.length ? <Card><P muted>Aucun document. Touche un document pour l’ouvrir ou l’envoyer.</P></Card> : null}
    </Screen>
  );
}
